using Keryx.Application.Dashboards.Cards;
using Keryx.Domain.Catalogue;
using Keryx.Domain.Collection;
using Keryx.Domain.Dashboards;
using Keryx.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Application.Tests.Dashboards;

// Unit Test
// Traces to: L2-102 AC2 (live_feed, Show); L2-107 AC1, AC2; L2-106 AC5; ADR 0026
// Description: A live feed finds, while a run is in progress, the items it has newly staged
// (not those it saw again, nor another run's), and otherwise the items the last finished run
// first collected, an article with a linked event counting as an event; newest first, filtered
// by Show, at most 50. One case per row.
public sealed class LiveFeedTests : IAsyncDisposable
{
    private static readonly DateTimeOffset LastRunAt = new(2026, 11, 28, 11, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset RunningAt = new(2026, 11, 28, 14, 46, 0, TimeSpan.Zero);

    private readonly KeryxDbContext db = new(new DbContextOptionsBuilder<KeryxDbContext>()
        .UseInMemoryDatabase("live-feed-" + Guid.NewGuid().ToString("N")).Options);

    public ValueTask DisposeAsync() => db.DisposeAsync();

    [Theory]
    [InlineData(true, "all", "Hill|Deadlift|Sunrise")]
    [InlineData(true, "articles", "Hill|Sunrise")]
    [InlineData(true, "events", "Deadlift")]
    [InlineData(false, "all", "Advent walk|Lifting")]
    [InlineData(false, "articles", "Lifting")]
    [InlineData(false, "events", "Advent walk")]
    public async Task Given_a_run_in_progress_or_not_When_a_live_feed_with_this_show_reads_Then_it_finds_its_items_newest_first(
        bool running, string show, string expected)
    {
        var earlier = await FinishedRunAsync(LastRunAt.AddHours(-6));
        db.Articles.Add(Collect("Older", LastRunAt.AddHours(-6).AddMinutes(1)));
        var last = await FinishedRunAsync(LastRunAt);
        var lifting = Collect("Lifting", LastRunAt.AddMinutes(1));
        var walk = Collect("Advent walk", LastRunAt.AddMinutes(2));
        db.Articles.AddRange(lifting, walk);
        await db.SaveChangesAsync(TestContext.Current.CancellationToken);
        db.Events.Add(EventRecord.From(
            new EventFacts(walk.Url, "Advent walk", new EventTime(LastRunAt.AddDays(1), "America/Toronto"), null, "Harbourfront Centre", "toronto", 0.70m, PublicationStatus.Published),
            null, walk, 1, "Harbourfront Prayer Walk", LastRunAt.AddMinutes(2)));
        if (running)
        {
            var run = Run.Start(RunWorker.Collection, RunTrigger.Schedule, RunningAt);
            db.Runs.Add(run);
            await db.SaveChangesAsync(TestContext.Current.CancellationToken);
            db.StagedArticles.AddRange(
                Staged(run, StagedAction.Add, "Sunrise", RunningAt.AddMinutes(1)),
                Staged(run, StagedAction.Add, "Deadlift", RunningAt.AddMinutes(2)).WithEvent(new EventTime(RunningAt.AddDays(3), "America/Toronto"), null, "Grace Barbell Club"),
                Staged(run, StagedAction.Add, "Hill", RunningAt.AddMinutes(3)),
                Staged(run, StagedAction.Seen, "Seen again", RunningAt.AddMinutes(4)),
                Staged(run, StagedAction.Update, "Updated", RunningAt.AddMinutes(4)),
                Staged(earlier, StagedAction.Add, "Another run's", RunningAt.AddMinutes(5)));
        }

        await db.SaveChangesAsync(TestContext.Current.CancellationToken);

        var (found, items) = await LiveFeed.FindAsync(db, Show(show), TestContext.Current.CancellationToken);

        Assert.Equal(expected, string.Join('|', items.Select(item => item.Title)));
        Assert.Equal(running, found!.Running);
        Assert.Equal(running ? RunningAt : last.StartedAt, found.StartedAt);
        Assert.All(items, item => Assert.Equal(item.Title is "Deadlift" or "Advent walk" ? "event" : "article", item.Kind));
    }

    [Fact]
    public async Task Given_a_run_has_staged_60_items_When_its_live_feed_reads_Then_it_finds_the_50_newest()
    {
        var run = Run.Start(RunWorker.Collection, RunTrigger.Schedule, RunningAt);
        db.Runs.Add(run);
        await db.SaveChangesAsync(TestContext.Current.CancellationToken);
        db.StagedArticles.AddRange(Enumerable.Range(1, 60).Select(minute => Staged(run, StagedAction.Add, $"Item {minute}", RunningAt.AddMinutes(minute))));
        await db.SaveChangesAsync(TestContext.Current.CancellationToken);

        var (_, items) = await LiveFeed.FindAsync(db, Show("all"), TestContext.Current.CancellationToken);

        Assert.Equal(Enumerable.Range(11, 50).Reverse().Select(minute => $"Item {minute}"), items.Select(item => item.Title));
    }

    [Fact]
    public async Task Given_no_run_ever_When_a_live_feed_reads_Then_it_finds_no_run_and_nothing()
    {
        var (run, items) = await LiveFeed.FindAsync(db, Show("all"), TestContext.Current.CancellationToken);

        Assert.Null(run);
        Assert.Empty(items);
    }

    private async Task<Run> FinishedRunAsync(DateTimeOffset at)
    {
        var run = Run.Start(RunWorker.Collection, RunTrigger.Schedule, at);
        run.Finish(new RunCounts(), at.AddMinutes(4));
        db.Runs.Add(run);
        await db.SaveChangesAsync(TestContext.Current.CancellationToken);
        return run;
    }

    private static CardSettings Show(string show) =>
        CardCatalogue.Validate(CardType.LiveFeed, new Dictionary<string, string> { ["show"] = show }).Settings!;

    private static Article Collect(string title, DateTimeOffset at) =>
        Article.Collect(new ArticleFacts($"https://example.org/{title}", title, "All welcome.", "community", "toronto", [], null, 0.70m, PublicationStatus.Published), null, 1, "Example feed", at);

    private static StagedArticle Staged(Run run, StagedAction action, string title, DateTimeOffset at) =>
        StagedArticle.Of(run.Id, action, null, 1, "Example feed",
            new ArticleFacts($"https://example.org/{title}", title, "All welcome.", "community", "toronto", [], null, 0.70m, PublicationStatus.Published), at);
}
