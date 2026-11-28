using Keryx.Application.Dashboards.Cards;
using Keryx.Domain.Catalogue;
using Keryx.Domain.Collection;
using Keryx.Domain.Dashboards;
using Keryx.Domain.Seeding;
using Keryx.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Application.Tests.Dashboards;

// Unit Test
// Traces to: L2-102 AC2, AC3
// Description: A latest-event card finds its one event by each of its settings: the order, the
// region and category (any, or a slug matched exactly) and the status (published, or any). One
// case per setting value, against the same four events.
public sealed class LatestEventsTests : IAsyncDisposable
{
    private static readonly DateTimeOffset Now = new(2026, 11, 28, 14, 46, 0, TimeSpan.Zero);

    private readonly KeryxDbContext db = new(new DbContextOptionsBuilder<KeryxDbContext>()
        .UseInMemoryDatabase("events-" + Guid.NewGuid().ToString("N")).Options);

    public ValueTask DisposeAsync() => db.DisposeAsync();

    [Theory]
    // Next to start, served, anywhere: the Toronto walk tomorrow (the hidden one is sooner).
    [InlineData("next_to_start", "any", "any", "published", "Prayer walk")]
    // Newest collected: the Ajax race, first seen an hour ago, though it starts last.
    [InlineData("newest_collected", "any", "any", "published", "Ajax 5K")]
    [InlineData("next_to_start", "ajax", "any", "published", "Ajax 5K")]
    [InlineData("next_to_start", "gta", "any", "published", null)]
    [InlineData("next_to_start", "any", "races-challenges", "published", "Ajax 5K")]
    [InlineData("next_to_start", "any", "nutrition", "published", null)]
    // Any status: the hidden gathering, the soonest of all.
    [InlineData("next_to_start", "any", "any", "any", "Hidden gathering")]
    public async Task Given_four_events_When_a_card_with_these_settings_reads_Then_it_finds_its_one(
        string order, string region, string category, string status, string? expected)
    {
        db.Regions.AddRange(SeedData.Regions());
        db.Categories.AddRange(SeedData.Categories());
        var walk = Collect("events", PublicationStatus.Published, Now.AddDays(-3));
        var race = Collect("races-challenges", PublicationStatus.Published, Now.AddHours(-1));
        var hidden = Collect("events", PublicationStatus.Hidden, Now.AddDays(-2));
        db.Events.AddRange(
            Event("Prayer walk", walk, "toronto", Now.AddDays(1), Now.AddDays(-3)),
            Event("Ajax 5K", race, "ajax", Now.AddDays(9), Now.AddHours(-1)),
            Event("Last week's walk", walk, "toronto", Now.AddDays(-7), Now.AddDays(-8)),
            Event("Hidden gathering", hidden, "toronto", Now.AddHours(2), Now.AddDays(-2)));
        await db.SaveChangesAsync(TestContext.Current.CancellationToken);
        var settings = CardCatalogue.Validate(CardType.LatestEvent, new Dictionary<string, string>
        {
            ["order"] = order,
            ["region"] = region,
            ["category"] = category,
            ["status"] = status,
        }).Settings!;

        var found = await LatestEvents.FindAsync(db, settings, Now, TestContext.Current.CancellationToken);

        Assert.Equal(expected, found?.Title);
    }

    private Article Collect(string category, PublicationStatus status, DateTimeOffset at)
    {
        var article = Article.Collect(new ArticleFacts($"https://example.org/{category}/{at.UtcTicks}", "Article", "All welcome.", category, "toronto", [], null, 0.70m, status),
            null, 1, "Example feed", at);
        db.Articles.Add(article);
        return article;
    }

    private static EventRecord Event(string title, Article article, string region, DateTimeOffset startsAt, DateTimeOffset seen) =>
        EventRecord.From(
            new EventFacts($"https://example.org/events/{title}", title, new EventTime(startsAt, "America/Toronto"), null, "Somewhere", region, 0.70m, PublicationStatus.Published),
            null, article, 1, "Example feed", seen);
}
