using System.Text.Json;
using Keryx.Api.Tests.Fakes;
using Keryx.Api.Tests.Session;
using Keryx.Application.Abstractions;
using Keryx.Application.Collection;
using Keryx.Application.Sources;
using Keryx.Domain.Collection;
using Keryx.Domain.Sources;
using Keryx.Infrastructure.Persistence;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using static Keryx.Api.Tests.Runs.CollectionRuns;

namespace Keryx.Api.Tests.Runs;

// Acceptance Test
// Traces to: L2-058 AC1; L2-019 AC2
// Description: While a run is in progress, `GET /admin/v1/runs/{id}` serves `sources_ok` and
// `sources_failed` as each source finishes, beside `sources_checked`, so the Sources OK and
// Sources failed tiles advance with the run rather than reading 0 until it ends.
public sealed class RunProgressTests
{
    private const string Answers = "https://redeemedrun.ca/feed";
    private const string Gone = "https://gone.example/feed";
    private const string Slow = "https://lifepointfit.ca/feed";

    [Fact]
    public async Task Given_two_of_three_sources_have_finished_one_failed_When_the_run_is_read_in_progress_Then_sources_ok_and_sources_failed_count_them()
    {
        using var factory = new Factory();
        await StaffClient.SeedAsync(factory);
        await AddSourceAsync(factory, SourceKind.Rss, Answers, "Redeemed Run Club", "toronto");
        // Not answered by the fake: not found.
        await AddSourceAsync(factory, SourceKind.Rss, Gone, "Gone Gym", "toronto");
        await AddSourceAsync(factory, SourceKind.Rss, Slow, "LifePoint Fitness", "toronto");
        factory.Sources.AnswerFeed(Answers, Feed(("Sunrise running group meets weekly", "https://redeemedrun.ca/n/1", "All welcome.")));
        var slow = factory.Sources.Hold(Slow);
        var twoChecked = new TaskCompletionSource<int>(TaskCreationOptions.RunContinuationsAsynchronously);
        var lastChecked = 0;
        factory.Fault.AfterSave = context =>
        {
            foreach (var run in context.ChangeTracker.Entries<Run>().Select(entry => entry.Entity))
            {
                lastChecked = run.SourcesChecked;
                if (run.SourcesChecked == 2)
                {
                    twoChecked.TrySetResult(run.SourcesChecked);
                }
            }
        };
        var runId = await PendingRunAsync(factory);
        var running = SendAsync(factory);
        try
        {
            try
            {
                await twoChecked.Task.WaitAsync(TimeSpan.FromSeconds(10), TestContext.Current.CancellationToken);
            }
            catch (TimeoutException)
            {
                throw new TimeoutException($"The run never saved 2 sources checked; the last save had {lastChecked}.");
            }

            using var client = await StaffClient.OpenAsync(factory);
            var progress = await ReadRunAsync(client, runId);
            Assert.Equal("running", progress.GetProperty("outcome").GetString());
            Assert.Equal((2, 3), (progress.GetProperty("sources_checked").GetInt32(), progress.GetProperty("sources_total").GetInt32()));
            Assert.Equal((1, 1), Sources(progress));
        }
        finally
        {
            // The slow source answers now, whatever was asserted, so the run ends with the test.
            slow.TrySetResult(SourceFetchResult.Fetched(Feed(("Faith and fitness night for Toronto youth", "https://lifepointfit.ca/e/1", "Games.")), "application/rss+xml"));
            await running;
        }

        using var after = await StaffClient.OpenAsync(factory);
        var finished = await ReadRunAsync(after, runId);
        Assert.Equal("completed_with_issues", finished.GetProperty("outcome").GetString());
        Assert.Equal((2, 1), Sources(finished));
    }

    private static (int Ok, int Failed) Sources(JsonElement run) =>
        (run.GetProperty("sources_ok").GetInt32(), run.GetProperty("sources_failed").GetInt32());

    /// <summary>A pending run named by the lease, as a slot makes it.</summary>
    private static async Task<string> PendingRunAsync(ApiFactory factory)
    {
        await using var scope = factory.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<KeryxDbContext>();
        var run = Run.Start(RunWorker.Collection, RunTrigger.Schedule, factory.Time.GetUtcNow());
        db.Runs.Add(run);
        var lease = RunLease.For(RunWorker.Collection, factory.Time.GetUtcNow());
        lease.Claim(run.PublicId);
        db.RunLeases.Add(lease);
        await db.SaveChangesAsync(TestContext.Current.CancellationToken);
        return run.PublicId;
    }

    private static async Task SendAsync(ApiFactory factory)
    {
        await using var scope = factory.Services.CreateAsyncScope();
        await scope.ServiceProvider.GetRequiredService<ISender>().Send(new RunCollectionCommand(), TestContext.Current.CancellationToken);
    }

    private sealed class Factory : ApiFactory
    {
        public SaveFault.Switch Fault { get; } = new();

        protected override void ConfigureServices(IServiceCollection services)
        {
            services.AddScoped<IAppDbContext>(provider => new SaveFault(provider.GetRequiredService<KeryxDbContext>(), Fault));
        }
    }
}
