using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Keryx.Api.Tests.Session;
using Keryx.Domain.Collection;
using Keryx.Domain.Sources;
using Keryx.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using static Keryx.Api.Tests.Runs.CollectionRuns;

namespace Keryx.Api.Tests.Dashboards;

// Acceptance Test
// Traces to: L2-102 AC2; L2-106 AC1, AC4, AC5; L2-045 AC2, AC3; L2-100 AC2 ("Failing sources");
// L2-112 AC2, AC3; decision 27
// Description: The default dashboard's "Failing sources" lists the sources the failing-sources
// metric counts (not removed, failing), each with its most severe open issue and the run it last
// occurred in, in Overview's order; a source whose issue is muted comes last with none. A healthy
// source with an open warning and a removed failing source are left out; with none failing the
// card is empty. Each failing source carries its kind and its site, the absolute http(s) address
// it is read from, or null for a news query, which has no site.
public sealed class SourceHealthCardDataTests
{
    private const int HealthCard = 6;
    private static readonly string[] DataKeys = ["card_id", "read_at", "sources", "state", "type"];
    private static readonly string[] SourceKeys = ["issue", "site_url", "source_id", "source_kind", "source_name"];
    private static readonly string[] IssueKeys = ["consecutive_runs", "id", "kind", "run_id", "severity", "since"];

    [Fact]
    public async Task Given_failing_healthy_and_removed_sources_When_Failing_sources_is_read_Then_each_failing_one_comes_with_its_most_severe_open_issue()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var now = factory.Time.GetUtcNow();
        var redeemed = await SourceAsync(factory, "https://redeemedrun.ca/feed", "Redeemed Run Club Toronto");
        var covenant = await SourceAsync(factory, "https://covenantcycling.ca/feed", "Covenant Cycling Collective");
        var kingdom = await SourceAsync(factory, "https://kingdomstrong.ca/feed", "Kingdom Strong CrossFit");
        var lifePoint = await SourceAsync(factory, "https://lifepointfit.ca/feed", "LifePoint Fitness");
        var removed = await SourceAsync(factory, "https://gone.example.org/feed", "Gone Away Gym");
        var run = Run.Start(RunWorker.Collection, RunTrigger.Schedule, now.AddHours(-4));
        var notFound = RunIssue.ForSource(RunWorker.Collection, IssueSeverity.Error, IssueKind.SourceNotFound, redeemed.Id, "Nothing was found.", now.AddHours(-4));
        var redeemedHeld = RunIssue.ForSource(RunWorker.Collection, IssueSeverity.Warning, IssueKind.ItemsHeld, redeemed.Id, "2 items held.", now.AddDays(-3));
        var timeout = RunIssue.ForSource(RunWorker.Collection, IssueSeverity.Error, IssueKind.SourceTimeout, covenant.Id, "No answer within 30s.", now.AddDays(-1));
        for (var i = 0; i < 3; i++)
        {
            timeout.Continue("No answer within 30s.");
        }

        var muted = RunIssue.ForSource(RunWorker.Collection, IssueSeverity.Error, IssueKind.SourceBlocked, kingdom.Id, "Blocked.", now.AddDays(-2));
        var held = RunIssue.ForSource(RunWorker.Collection, IssueSeverity.Warning, IssueKind.ItemsHeld, lifePoint.Id, "1 item held.", now.AddHours(-4));
        var gone = RunIssue.ForSource(RunWorker.Collection, IssueSeverity.Error, IssueKind.SourceNotFound, removed.Id, "Nothing was found.", now.AddHours(-4));
        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<KeryxDbContext>();
            long[] failing = [redeemed.Id, covenant.Id, kingdom.Id, removed.Id];
            foreach (var source in await db.Sources.Where(source => failing.Contains(source.Id)).ToListAsync(TestContext.Current.CancellationToken))
            {
                source.RecordFetchFailed(now.AddHours(-4), "failed");
            }

            (await db.Sources.SingleAsync(source => source.Id == removed.Id, TestContext.Current.CancellationToken)).Remove(now.AddHours(-1));
            db.Runs.Add(run);
            db.RunIssues.AddRange(notFound, redeemedHeld, timeout, muted, held, gone);
            db.IssueOccurrences.AddRange(
                IssueOccurrence.Of(notFound, run, now.AddHours(-4)), IssueOccurrence.Of(redeemedHeld, run, now.AddHours(-4)),
                IssueOccurrence.Of(timeout, run, now.AddHours(-4)), IssueOccurrence.Of(muted, run, now.AddHours(-4)),
                IssueOccurrence.Of(held, run, now.AddHours(-4)), IssueOccurrence.Of(gone, run, now.AddHours(-4)));
            await db.SaveChangesAsync(TestContext.Current.CancellationToken);
            db.Entry(muted).Property(issue => issue.State).CurrentValue = IssueState.Muted;
            await db.SaveChangesAsync(TestContext.Current.CancellationToken);
        }

        var (id, cards) = await DashboardCards.DefaultAsync(client);

        using var response = await client.GetAsync(DashboardCards.Data(id, cards[HealthCard]), TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var data = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal(DataKeys, DashboardCards.Keys(data));
        Assert.Equal(("source_health", "ready"), (data.GetProperty("type").GetString(), data.GetProperty("state").GetString()));
        var sources = data.GetProperty("sources").EnumerateArray().ToList();
        Assert.Equal(
            ["Covenant Cycling Collective", "Redeemed Run Club Toronto", "Kingdom Strong CrossFit"],
            sources.Select(source => source.GetProperty("source_name").GetString()));
        Assert.Equal(SourceKeys, DashboardCards.Keys(sources[0]));
        Assert.Equal(covenant.PublicId, sources[0].GetProperty("source_id").GetString());
        var issue = sources[0].GetProperty("issue");
        Assert.Equal(IssueKeys, DashboardCards.Keys(issue));
        Assert.Equal((timeout.PublicId, run.PublicId, "error", "source_timeout", 4, now.AddDays(-1)),
            (issue.GetProperty("id").GetString(), issue.GetProperty("run_id").GetString(), issue.GetProperty("severity").GetString(),
                issue.GetProperty("kind").GetString(), issue.GetProperty("consecutive_runs").GetInt32(), issue.GetProperty("since").GetDateTimeOffset()));
        Assert.Equal(notFound.PublicId, sources[1].GetProperty("issue").GetProperty("id").GetString());
        Assert.Equal(JsonValueKind.Null, sources[2].GetProperty("issue").ValueKind);
    }

    [Fact]
    public async Task Given_a_failing_feed_and_a_failing_news_query_When_Failing_sources_is_read_Then_the_feed_carries_its_address_and_the_query_no_site()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var now = factory.Time.GetUtcNow();
        await SourceAsync(factory, "https://redeemedrun.ca/feed", "Redeemed Run Club Toronto");
        await using (var scope = factory.Services.CreateAsyncScope())
        {
            // The seed data's news query, "Toronto church fitness", fails with the feed.
            var db = scope.ServiceProvider.GetRequiredService<KeryxDbContext>();
            foreach (var source in await db.Sources.ToListAsync(TestContext.Current.CancellationToken))
            {
                source.RecordFetchFailed(now.AddHours(-4), "failed");
            }

            await db.SaveChangesAsync(TestContext.Current.CancellationToken);
        }

        var (id, cards) = await DashboardCards.DefaultAsync(client);

        var data = await client.GetFromJsonAsync<JsonElement>(DashboardCards.Data(id, cards[HealthCard]), TestContext.Current.CancellationToken);

        // Neither has an open issue, so both come by name (L2-045 order); every source keeps its link (L2-112 AC3).
        Assert.Equal(
            [
                ("Redeemed Run Club Toronto", "rss", "https://redeemedrun.ca/feed"),
                ("Toronto church fitness", "news_query", null),
            ],
            data.GetProperty("sources").EnumerateArray().Select(source => (
                source.GetProperty("source_name").GetString(), source.GetProperty("source_kind").GetString(), source.GetProperty("site_url").GetString())));
    }

    [Fact]
    public async Task Given_no_failing_source_When_Failing_sources_is_read_Then_it_is_empty()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        await SourceAsync(factory, "https://redeemedrun.ca/feed", "Redeemed Run Club Toronto");
        var (id, cards) = await DashboardCards.DefaultAsync(client);

        var data = await client.GetFromJsonAsync<JsonElement>(DashboardCards.Data(id, cards[HealthCard]), TestContext.Current.CancellationToken);

        Assert.Equal(DataKeys, DashboardCards.Keys(data));
        Assert.Equal("empty", data.GetProperty("state").GetString());
        Assert.Equal(0, data.GetProperty("sources").GetArrayLength());
    }

    private static async Task<(long Id, string PublicId)> SourceAsync(ApiFactory factory, string address, string name)
    {
        var id = await AddSourceAsync(factory, SourceKind.Rss, address, name, "toronto");
        await using var scope = factory.Services.CreateAsyncScope();
        var source = await scope.ServiceProvider.GetRequiredService<KeryxDbContext>().Sources
            .SingleAsync(source => source.PublicId == id, TestContext.Current.CancellationToken);
        return (source.Id, source.PublicId);
    }
}
