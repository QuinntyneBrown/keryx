using System.Net;
using System.Net.Http.Json;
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
using Microsoft.Extensions.DependencyInjection;
using static Keryx.Api.Tests.Runs.CollectionRuns;

namespace Keryx.Api.Tests.Dashboards;

// Acceptance Test
// Traces to: L2-107 AC1; L2-102 AC2 (live_feed); L2-106 AC1, AC5; L2-112 AC3; decision 26; ADR 0026
// Description: While a collection runs, the live collection card reads each item the run has
// stored so far, newest first, with its kind, title, source, the time the run stored it (not
// the run's start) and the http(s) link it was fetched from, and names the run in progress. A source still being fetched adds nothing yet.
// Once the run has published, the card reads the run's items with the same keys and each its own
// time, and the run as finished.
public sealed class LiveFeedCardDataTests
{
    private static readonly string[] DataKeys = ["card_id", "items", "read_at", "run", "state", "type"];
    private static readonly string[] ItemKeys = ["at", "key", "kind", "source_name", "title", "url"];
    private static readonly string[] RunKeys = ["id", "running", "started_at"];

    private const string Redeemed = "https://redeemedrun.ca/feed";
    private const string LifePoint = "https://lifepointfit.ca/feed";

    [Fact]
    public async Task Given_a_run_has_stored_one_source_and_waits_on_another_When_the_live_feed_is_read_Then_it_shows_the_stored_items_newest_first_at_the_time_they_were_stored()
    {
        using var factory = new Factory();
        await StaffClient.SeedAsync(factory);
        await AddSourceAsync(factory, SourceKind.Rss, Redeemed, "Redeemed Run Club", "toronto");
        await AddSourceAsync(factory, SourceKind.Rss, LifePoint, "LifePoint Fitness", "toronto");
        factory.Sources.AnswerFeed(Redeemed, Feed(
            ("Sunrise running group meets weekly at the lake", "https://redeemedrun.ca/n/1", "All welcome."),
            ("Redeemed Run Club adds a Saturday hill session", "https://redeemedrun.ca/n/2", "Bring water.")));
        var slow = factory.Sources.Hold(LifePoint);
        var oneChecked = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        var lastChecked = 0;
        factory.Fault.AfterSave = context =>
        {
            foreach (var run in context.ChangeTracker.Entries<Run>().Select(entry => entry.Entity))
            {
                lastChecked = run.SourcesChecked;
                if (run.SourcesChecked == 1)
                {
                    oneChecked.TrySetResult();
                }
            }
        };
        using var client = await StaffClient.OpenAsync(factory);
        var (id, cards) = await DashboardCards.DefaultAsync(client);
        var liveFeed = cards[5];
        var (runId, startedAt) = await PendingRunAsync(factory);
        // The run executes a minute after it was made: each item's time is its own, not the run's start.
        factory.Time.Advance(TimeSpan.FromMinutes(1));
        var storedAt = factory.Time.GetUtcNow();
        var running = SendAsync(factory);
        List<string> keys;
        try
        {
            try
            {
                await oneChecked.Task.WaitAsync(TimeSpan.FromSeconds(10), TestContext.Current.CancellationToken);
            }
            catch (TimeoutException)
            {
                throw new TimeoutException($"The run never saved its first source; the last save had {lastChecked} checked.");
            }

            using var response = await client.GetAsync(DashboardCards.Data(id, liveFeed), TestContext.Current.CancellationToken);

            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            var data = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
            Assert.Equal(DataKeys, DashboardCards.Keys(data));
            Assert.Equal(("live_feed", "ready", liveFeed), (data.GetProperty("type").GetString(), data.GetProperty("state").GetString(), data.GetProperty("card_id").GetString()));
            var run = data.GetProperty("run");
            Assert.Equal(RunKeys, DashboardCards.Keys(run));
            Assert.Equal((runId, true, startedAt), (run.GetProperty("id").GetString(), run.GetProperty("running").GetBoolean(), run.GetProperty("started_at").GetDateTimeOffset()));
            var items = data.GetProperty("items").EnumerateArray().ToList();
            Assert.Equal(ItemKeys, DashboardCards.Keys(items[0]));
            // Staged in the feed's order at one time: the later row is the newer.
            Assert.Equal(
                ["Redeemed Run Club adds a Saturday hill session", "Sunrise running group meets weekly at the lake"],
                items.Select(item => item.GetProperty("title").GetString()));
            Assert.All(items, item => Assert.Equal(("article", "Redeemed Run Club", storedAt), (item.GetProperty("kind").GetString(), item.GetProperty("source_name").GetString(), item.GetProperty("at").GetDateTimeOffset())));
            Assert.All(items, item => Assert.Matches("^[0-9a-f]{16}$", item.GetProperty("key").GetString()));
            // Each staged item links to the page it was fetched from, before it is published (L2-112 AC3).
            Assert.Equal(
                ["https://redeemedrun.ca/n/2", "https://redeemedrun.ca/n/1"],
                items.Select(item => item.GetProperty("url").GetString()));
            Assert.NotEqual(items[0].GetProperty("key").GetString(), items[1].GetProperty("key").GetString());
            keys = [.. items.Select(item => item.GetProperty("key").GetString()!)];
        }
        finally
        {
            // The slow source answers two minutes later, whatever was asserted, so the run ends with the test.
            factory.Time.Advance(TimeSpan.FromMinutes(2));
            slow.TrySetResult(SourceFetchResult.Fetched(Feed(("Faith and fitness night for Toronto youth", "https://lifepointfit.ca/e/1", "Games.")), "application/rss+xml"));
            await running;
        }

        var after = await client.GetFromJsonAsync<JsonElement>(DashboardCards.Data(id, liveFeed), TestContext.Current.CancellationToken);

        Assert.Equal((runId, false), (after.GetProperty("run").GetProperty("id").GetString(), after.GetProperty("run").GetProperty("running").GetBoolean()));
        var published = after.GetProperty("items").EnumerateArray()
            .Select(item => (item.GetProperty("title").GetString(), item.GetProperty("source_name").GetString(), item.GetProperty("at").GetDateTimeOffset(), item.GetProperty("url").GetString()))
            .ToList();
        Assert.Equal(
            [
                ("Faith and fitness night for Toronto youth", "LifePoint Fitness", storedAt.AddMinutes(2), "https://lifepointfit.ca/e/1"),
                ("Redeemed Run Club adds a Saturday hill session", "Redeemed Run Club", storedAt, "https://redeemedrun.ca/n/2"),
                ("Sunrise running group meets weekly at the lake", "Redeemed Run Club", storedAt, "https://redeemedrun.ca/n/1"),
            ],
            published);
        Assert.Equal(keys, after.GetProperty("items").EnumerateArray().Skip(1).Select(item => item.GetProperty("key").GetString()!));
    }

    /// <summary>A pending run named by the lease, as a slot makes it: its id and start.</summary>
    private static async Task<(string Id, DateTimeOffset StartedAt)> PendingRunAsync(ApiFactory factory)
    {
        await using var scope = factory.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<KeryxDbContext>();
        var run = Run.Start(RunWorker.Collection, RunTrigger.Schedule, factory.Time.GetUtcNow());
        db.Runs.Add(run);
        var lease = RunLease.For(RunWorker.Collection, factory.Time.GetUtcNow());
        lease.Claim(run.PublicId);
        db.RunLeases.Add(lease);
        await db.SaveChangesAsync(TestContext.Current.CancellationToken);
        return (run.PublicId, run.StartedAt);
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
