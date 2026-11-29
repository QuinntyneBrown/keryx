using Keryx.Application.Dashboards.Cards;
using Keryx.Domain.Catalogue;
using Keryx.Domain.Collection;
using Keryx.Domain.Dashboards;
using Keryx.Domain.Seeding;
using Keryx.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Application.Tests.Dashboards;

// Unit Test
// Traces to: L2-102 AC2; L2-106 AC4, AC5
// Description: An events-list card finds its events by each of its settings: the range (7, 30 or
// 90 days from now), the count (3 to 10), the region (any, or a slug matched exactly, named in the
// answer), the category and the status (published, or any). One case per row, against the same
// six events.
public sealed class EventsListTests : IAsyncDisposable
{
    private static readonly DateTimeOffset Now = new(2026, 11, 28, 14, 46, 0, TimeSpan.Zero);

    private readonly KeryxDbContext db = new(new DbContextOptionsBuilder<KeryxDbContext>()
        .UseInMemoryDatabase("events-list-" + Guid.NewGuid().ToString("N")).Options);

    public ValueTask DisposeAsync() => db.DisposeAsync();

    [Theory]
    // 7 days, 5, anywhere, served: the walk, the run and the bootcamp (the hidden one, the past one
    // and the two beyond the week are left out).
    [InlineData("7d", "5", "any", "any", "published", "Prayer walk|Advent run|Bootcamp", null)]
    [InlineData("30d", "5", "any", "any", "published", "Prayer walk|Advent run|Bootcamp|Ajax 5K", null)]
    [InlineData("90d", "5", "any", "any", "published", "Prayer walk|Advent run|Bootcamp|Ajax 5K|Spring retreat", null)]
    [InlineData("90d", "3", "any", "any", "published", "Prayer walk|Advent run|Bootcamp", null)]
    [InlineData("30d", "5", "ajax", "any", "published", "Ajax 5K", "Ajax")]
    [InlineData("7d", "5", "gta", "any", "published", "", "Greater Toronto Area")]
    [InlineData("30d", "5", "any", "races-challenges", "published", "Ajax 5K", null)]
    // Any status: the hidden gathering in an hour comes first.
    [InlineData("7d", "5", "any", "any", "any", "Hidden gathering|Prayer walk|Advent run|Bootcamp", null)]
    public async Task Given_six_events_When_a_card_with_these_settings_reads_Then_it_finds_its_events_soonest_first(
        string range, string count, string region, string category, string status, string expected, string? regionName)
    {
        db.Regions.AddRange(SeedData.Regions());
        db.Categories.AddRange(SeedData.Categories());
        var events = Collect("events", PublicationStatus.Published);
        var race = Collect("races-challenges", PublicationStatus.Published);
        var hidden = Collect("events", PublicationStatus.Hidden);
        db.Events.AddRange(
            Event("Bootcamp", events, "markham", Now.AddDays(6)),
            Event("Prayer walk", events, "toronto", Now.AddHours(16)),
            Event("Advent run", events, "toronto", Now.AddDays(2)),
            Event("Ajax 5K", race, "ajax", Now.AddDays(9)),
            Event("Spring retreat", events, "toronto", Now.AddDays(80)),
            Event("Last week's walk", events, "toronto", Now.AddDays(-7)),
            Event("Hidden gathering", hidden, "toronto", Now.AddHours(1)));
        await db.SaveChangesAsync(TestContext.Current.CancellationToken);
        var settings = CardCatalogue.Validate(CardType.EventsList, new Dictionary<string, string>
        {
            ["range"] = range,
            ["count"] = count,
            ["region"] = region,
            ["category"] = category,
            ["status"] = status,
        }).Settings!;

        var found = await EventsList.FindAsync(db, settings, Now, TestContext.Current.CancellationToken);

        Assert.Equal(expected, string.Join('|', found.Events.Select(item => item.Title)));
        Assert.Equal(regionName, found.Region);
    }

    [Fact]
    public async Task Given_twelve_events_this_week_When_a_card_of_ten_reads_Then_it_finds_ten()
    {
        var article = Collect("events", PublicationStatus.Published);
        db.Events.AddRange(Enumerable.Range(1, 12).Select(hour => Event($"Event {hour:00}", article, "toronto", Now.AddHours(hour))));
        await db.SaveChangesAsync(TestContext.Current.CancellationToken);
        var settings = CardCatalogue.Validate(CardType.EventsList, new Dictionary<string, string> { ["count"] = "10" }).Settings!;

        var found = await EventsList.FindAsync(db, settings, Now, TestContext.Current.CancellationToken);

        Assert.Equal(10, found.Events.Count);
        Assert.Equal("Event 01", found.Events[0].Title);
    }

    private Article Collect(string category, PublicationStatus status)
    {
        var article = Article.Collect(new ArticleFacts($"https://example.org/{category}/{status}", "Article", "All welcome.", category, "toronto", [], null, 0.70m, status),
            null, 1, "Example feed", Now.AddDays(-3));
        db.Articles.Add(article);
        return article;
    }

    private static EventRecord Event(string title, Article article, string region, DateTimeOffset startsAt) =>
        EventRecord.From(
            new EventFacts($"https://example.org/events/{title}", title, new EventTime(startsAt, "America/Toronto"), null, "Somewhere", region, 0.70m, PublicationStatus.Published),
            null, article, 1, "Example feed", Now.AddDays(-3));
}
