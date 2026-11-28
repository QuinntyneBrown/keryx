using Keryx.Application.Dashboards.Cards;
using Keryx.Domain.Catalogue;
using Keryx.Domain.Clients;
using Keryx.Domain.Collection;
using Keryx.Domain.Sources;
using Keryx.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Application.Tests.Dashboards;

// Unit Test
// Traces to: L2-102 AC4; L2-106 AC5
// Description: Each of the seven metrics counts its records for the window ending now and for the
// window before; the two counted now have no previous value. One case per metric row of the
// catalogue, every record placed on one side of a window's edge.
public sealed class CardMetricsTests : IAsyncDisposable
{
    /// <summary>28 November 2026, 09:46 in Toronto.</summary>
    private static readonly DateTimeOffset Now = new(2026, 11, 28, 14, 46, 0, TimeSpan.Zero);

    private readonly KeryxDbContext db = new(new DbContextOptionsBuilder<KeryxDbContext>()
        .UseInMemoryDatabase("metrics-" + Guid.NewGuid().ToString("N")).Options);

    public ValueTask DisposeAsync() => db.DisposeAsync();

    [Theory]
    [InlineData("24h", 2, 1)]
    [InlineData("7d", 4, 1)]
    [InlineData("30d", 5, 0)]
    public async Task Given_articles_either_side_of_each_edge_When_new_articles_is_counted_Then_each_window_counts_its_own(string window, int value, int previous)
    {
        // In the last 24 hours: 1 and 23 hours ago; the 24 before: 25 hours ago; then 6 and 10 days ago.
        Collect(PublicationStatus.Published, Hours(-1), Hours(-23), Hours(-25), Days(-6), Days(-10));

        Assert.Equal(new MetricCount(value, previous), await CountAsync("new_articles", window));
    }

    [Fact]
    public async Task Given_articles_in_each_status_When_articles_published_is_counted_Then_only_those_published_now_count()
    {
        Collect(PublicationStatus.Published, Hours(-1), Hours(-30));
        Collect(PublicationStatus.NeedsReview, Hours(-2));
        Collect(PublicationStatus.Hidden, Hours(-3), Hours(-31));

        Assert.Equal(new MetricCount(1, 1), await CountAsync("articles_published", "24h"));
    }

    [Fact]
    public async Task Given_runs_of_each_outcome_and_worker_When_failed_runs_is_counted_Then_only_failed_collections_count()
    {
        db.Runs.AddRange(
            Failed(RunWorker.Collection, Days(-1)),
            Failed(RunWorker.Collection, Days(-35)),
            Failed(RunWorker.Retention, Days(-2)),
            Finished(Days(-3)));
        await db.SaveChangesAsync(TestContext.Current.CancellationToken);

        Assert.Equal(new MetricCount(1, 1), await CountAsync("failed_runs", "30d"));
    }

    [Fact]
    public async Task Given_served_events_ahead_and_behind_When_upcoming_events_is_counted_Then_it_compares_the_next_window_with_the_last()
    {
        var article = Collect(PublicationStatus.Published, Hours(-1)).Single();
        var hidden = Collect(PublicationStatus.Hidden, Hours(-1)).Single();
        db.Events.AddRange(
            Event("Prayer walk", article, Days(1)),
            Event("Run club", article, Days(6)),
            Event("Retreat", article, Days(8)),
            Event("Advent run", article, Days(-2)),
            Event("Hidden meet-up", hidden, Days(2)));
        await db.SaveChangesAsync(TestContext.Current.CancellationToken);

        Assert.Equal(new MetricCount(2, 1), await CountAsync("upcoming_events", "7d"));
    }

    [Fact]
    public async Task Given_usage_by_the_hour_When_api_requests_is_counted_Then_the_window_ends_with_the_current_hour()
    {
        var product = ApiClient.Create("Christian Fitness", ["events:read"], "kx_live_000000000000000000000000", new string('0', 64), Now);
        db.ApiClients.Add(product);
        await db.SaveChangesAsync(TestContext.Current.CancellationToken);
        var hour = ApiUsageHour.HourOf(Now);
        foreach (var (start, requests) in new[] { (hour, 5), (hour.AddHours(-167), 3), (hour.AddHours(-168), 4), (hour.AddHours(-336), 50) })
        {
            var usage = ApiUsageHour.Start(product.Id, start);
            usage.Add(requests, 0, new int[LatencyBuckets.Count]);
            db.ApiUsageHours.Add(usage);
        }

        await db.SaveChangesAsync(TestContext.Current.CancellationToken);

        Assert.Equal(new MetricCount(8, 4), await CountAsync("api_requests", "7d"));
    }

    [Fact]
    public async Task Given_articles_in_each_status_When_needs_review_is_counted_Then_it_is_those_needing_review_now_with_no_previous()
    {
        Collect(PublicationStatus.NeedsReview, Hours(-1), Days(-90));
        Collect(PublicationStatus.Published, Hours(-2));

        Assert.Equal(new MetricCount(2, null), await CountAsync("needs_review", null));
    }

    [Fact]
    public async Task Given_failing_healthy_and_removed_sources_When_failing_sources_is_counted_Then_only_those_failing_and_kept_count()
    {
        db.Sources.RemoveRange(db.Sources);
        var failing = Source.Add(SourceKind.Rss, "https://redeemedrun.ca/feed", "Redeemed Run Club", "toronto", Now);
        failing.RecordFetchFailed(Hours(-1), "source_timeout");
        var removed = Source.Add(SourceKind.Rss, "https://covenantcycling.ca/feed", "Covenant Cycling", "toronto", Now);
        removed.RecordFetchFailed(Hours(-1), "source_timeout");
        removed.Remove(Now);
        db.Sources.AddRange(failing, removed, Source.Add(SourceKind.Rss, "https://gracefit.ca/feed", "Grace Fit", "toronto", Now));
        await db.SaveChangesAsync(TestContext.Current.CancellationToken);

        Assert.Equal(new MetricCount(1, null), await CountAsync("failing_sources", null));
    }

    private Task<MetricCount> CountAsync(string metric, string? window) =>
        CardMetrics.CountAsync(db, metric, window, Now, TestContext.Current.CancellationToken);

    private List<Article> Collect(PublicationStatus status, params DateTimeOffset[] collectedAt)
    {
        var articles = collectedAt.Select((at, i) => Article.Collect(
            new ArticleFacts($"https://example.org/{status}/{at.UtcTicks}/{i}", $"Article {i}", "All welcome.", "events", "toronto", [], null, 0.70m, status),
            null, 1, "Example feed", at)).ToList();
        db.Articles.AddRange(articles);
        db.SaveChanges();
        return articles;
    }

    private static EventRecord Event(string title, Article article, DateTimeOffset startsAt) =>
        EventRecord.From(
            new EventFacts($"https://example.org/events/{title}", title, new EventTime(startsAt, "America/Toronto"), null, "Trinity Bellwoods Park",
                "toronto", 0.70m, PublicationStatus.Published),
            null, article, 1, "Example feed", article.CollectedAt);

    private static Run Failed(RunWorker worker, DateTimeOffset at)
    {
        var run = Run.Start(worker, RunTrigger.Schedule, at.AddMinutes(-5));
        run.Fail("internal_error", null, at);
        return run;
    }

    private static Run Finished(DateTimeOffset at)
    {
        var run = Run.Start(RunWorker.Collection, RunTrigger.Schedule, at.AddMinutes(-5));
        run.Finish(new RunCounts(), at);
        return run;
    }

    private static DateTimeOffset Hours(int hours) => Now.AddHours(hours);

    private static DateTimeOffset Days(int days) => Now.AddDays(days);
}
