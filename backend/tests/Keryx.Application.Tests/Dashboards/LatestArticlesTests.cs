using Keryx.Application.Dashboards.Cards;
using Keryx.Domain.Catalogue;
using Keryx.Domain.Collection;
using Keryx.Domain.Dashboards;
using Keryx.Domain.Seeding;
using Keryx.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Application.Tests.Dashboards;

// Unit Test
// Traces to: L2-102 AC2; L2-106 AC5
// Description: A latest-articles card finds its articles by each of its settings: the count (3 to
// 10), the status (any, needs review, published, hidden), the region and the category (any, or a
// slug matched exactly), newest listed first. One case per row, against the same five articles.
public sealed class LatestArticlesTests : IAsyncDisposable
{
    private static readonly DateTimeOffset Now = new(2026, 11, 28, 14, 46, 0, TimeSpan.Zero);

    private readonly KeryxDbContext db = new(new DbContextOptionsBuilder<KeryxDbContext>()
        .UseInMemoryDatabase("latest-articles-" + Guid.NewGuid().ToString("N")).Options);

    public ValueTask DisposeAsync() => db.DisposeAsync();

    [Theory]
    [InlineData("5", "any", "any", "any", "Pastors|Barbell|Fuel|Ride|Bootcamp")]
    [InlineData("3", "any", "any", "any", "Pastors|Barbell|Fuel")]
    [InlineData("5", "needs_review", "any", "any", "Pastors")]
    [InlineData("5", "published", "any", "any", "Barbell|Fuel|Bootcamp")]
    [InlineData("5", "hidden", "any", "any", "Ride")]
    [InlineData("5", "any", "toronto", "any", "Pastors|Barbell")]
    [InlineData("5", "any", "gta", "any", "")]
    [InlineData("5", "any", "any", "nutrition", "Fuel")]
    public async Task Given_five_articles_When_a_card_with_these_settings_reads_Then_it_finds_its_articles_newest_first(
        string count, string status, string region, string category, string expected)
    {
        db.Regions.AddRange(SeedData.Regions());
        db.Articles.AddRange(
            Collect("Fuel", "nutrition", "mississauga", PublicationStatus.Published, Now.AddHours(-2)),
            Collect("Pastors", "community", "toronto", PublicationStatus.NeedsReview, Now.AddMinutes(-12)),
            Collect("Barbell", "community", "toronto", PublicationStatus.Published, Now.AddMinutes(-44)),
            Collect("Ride", "community", "oakville", PublicationStatus.Hidden, Now.AddHours(-5)),
            Collect("Bootcamp", "community", "markham", PublicationStatus.Published, Now.AddDays(-1)));
        await db.SaveChangesAsync(TestContext.Current.CancellationToken);
        var settings = CardCatalogue.Validate(CardType.LatestArticles, new Dictionary<string, string>
        {
            ["count"] = count,
            ["status"] = status,
            ["region"] = region,
            ["category"] = category,
        }).Settings!;

        var found = await LatestArticles.FindAsync(db, settings, TestContext.Current.CancellationToken);

        Assert.Equal(expected, string.Join('|', found.Select(article => article.Title)));
    }

    private static Article Collect(string title, string category, string region, PublicationStatus status, DateTimeOffset at) =>
        Article.Collect(new ArticleFacts($"https://example.org/{title}", title, "All welcome.", category, region, [], null, 0.70m, status), null, 1, "Example feed", at);
}
