using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Keryx.Api.Tests.Session;
using Keryx.Domain.Collection;
using Keryx.Infrastructure.Persistence;
using Microsoft.Extensions.DependencyInjection;

namespace Keryx.Api.Tests.Dashboards;

// Acceptance Test
// Traces to: L2-102 AC2; L2-106 AC1, AC4; L2-107 AC3 (as the Overview status card); L2-043; L2-100 AC2 ("Collection")
// Description: The default dashboard's "Collection" reads the status Overview reads: the last
// finished collection run and the one in progress, whether anything exists, and the next run, so
// both screens agree. Before any run it is empty, with the next run still given.
public sealed class RunStatusCardDataTests
{
    private const int CollectionCard = 3;
    private static readonly string[] DataKeys = ["card_id", "read_at", "run", "state", "type"];
    private static readonly Uri Status = new("/admin/v1/overview/status", UriKind.Relative);

    [Fact]
    public async Task Given_a_finished_run_and_one_in_progress_When_Collection_is_read_Then_it_is_Overviews_status()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var started = factory.Time.GetUtcNow().AddHours(-3).AddMinutes(-46);
        var last = Started(started, 64, 64);
        last.Finish(new RunCounts { Added = 47, SourcesOk = 62, SourcesFailed = 2 }, started.AddSeconds(252));
        var current = Started(factory.Time.GetUtcNow().AddMinutes(-3), 64, 38);
        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<KeryxDbContext>();
            db.Runs.AddRange(last, current);
            await db.SaveChangesAsync(TestContext.Current.CancellationToken);
        }

        var (id, cards) = await DashboardCards.DefaultAsync(client);

        using var response = await client.GetAsync(DashboardCards.Data(id, cards[CollectionCard]), TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var data = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal(DataKeys, DashboardCards.Keys(data));
        Assert.Equal(("run_status", "ready"), (data.GetProperty("type").GetString(), data.GetProperty("state").GetString()));
        var overview = await client.GetFromJsonAsync<JsonElement>(Status, TestContext.Current.CancellationToken);
        Assert.Equal(overview.GetRawText(), data.GetProperty("run").GetRawText());
        Assert.Equal(last.PublicId, data.GetProperty("run").GetProperty("last_run").GetProperty("id").GetString());
        Assert.Equal(38, data.GetProperty("run").GetProperty("current_run").GetProperty("sources_checked").GetInt32());
    }

    [Fact]
    public async Task Given_no_run_yet_When_Collection_is_read_Then_it_is_empty_with_the_next_run()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, cards) = await DashboardCards.DefaultAsync(client);

        var data = await client.GetFromJsonAsync<JsonElement>(DashboardCards.Data(id, cards[CollectionCard]), TestContext.Current.CancellationToken);

        Assert.Equal(DataKeys, DashboardCards.Keys(data));
        Assert.Equal("empty", data.GetProperty("state").GetString());
        var run = data.GetProperty("run");
        Assert.Equal(JsonValueKind.Null, run.GetProperty("last_run").ValueKind);
        Assert.Equal(JsonValueKind.Null, run.GetProperty("current_run").ValueKind);
        var overview = await client.GetFromJsonAsync<JsonElement>(Status, TestContext.Current.CancellationToken);
        Assert.Equal(overview.GetProperty("next_run_at").GetDateTimeOffset(), run.GetProperty("next_run_at").GetDateTimeOffset());
        Assert.True(run.GetProperty("next_run_at").GetDateTimeOffset() > data.GetProperty("read_at").GetDateTimeOffset());
    }

    private static Run Started(DateTimeOffset at, int total, int checkedSoFar)
    {
        var run = Run.Start(RunWorker.Collection, RunTrigger.Schedule, at);
        run.BeginExecution(total);
        for (var i = 0; i < checkedSoFar; i++)
        {
            run.SourceChecked(succeeded: true);
        }

        return run;
    }
}
