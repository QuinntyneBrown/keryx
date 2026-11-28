using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Keryx.Api.Tests.Fakes;
using Keryx.Api.Tests.Session;
using Keryx.Domain.Catalogue;
using Keryx.Domain.Collection;
using Keryx.Domain.Dashboards;

namespace Keryx.Api.Tests.Dashboards;

// Acceptance Test
// Traces to: L2-102 AC2, AC7; L2-106 AC1, AC4, AC5
// Description: A latest-articles card reads the newest articles first, at most its count, each
// with its title, organization, region's name, status and link; narrowed to one status it keeps
// only those, and with none it is empty.
public sealed class LatestArticlesCardDataTests
{
    private static readonly string[] DataKeys = ["articles", "card_id", "read_at", "state", "type"];
    private static readonly string[] ArticleKeys = ["id", "listed_at", "organization", "region", "status", "title", "url"];

    [Fact]
    public async Task Given_five_articles_When_a_card_of_three_is_read_Then_it_is_the_three_newest_in_any_status()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var now = factory.Time.GetUtcNow();
        await using (var store = TestStore.Open(factory.Store))
        {
            var club = Organization.Named("Grace Barbell Club", "toronto", "https://gracebarbell.ca", 1, "Grace Barbell Club", now.AddDays(-30));
            store.Articles.AddRange(
                Collect("Faithful Fuel: a dietitian on fasting and training in Advent", "https://faithfulfuel.ca/advent", "mississauga", PublicationStatus.Published, now.AddHours(-2), null),
                Collect("Toronto youth pastors challenge congregations to 100 km in March", "https://news.example.org/100km", "toronto", PublicationStatus.NeedsReview, now.AddMinutes(-12), null),
                Collect("Grace Barbell Club opens Saturday morning lifting for beginners", "https://gracebarbell.ca/news/saturday", "toronto", PublicationStatus.Published, now.AddMinutes(-44), club),
                Collect("Covenant Cycling Collective plans a spring charity ride", "https://covenantcycling.ca/spring", "oakville", PublicationStatus.Hidden, now.AddHours(-5), null),
                Collect("Last week's news", "https://example.org/old", "toronto", PublicationStatus.Published, now.AddDays(-7), null));
            await store.SaveChangesAsync(TestContext.Current.CancellationToken);
        }

        var (id, _) = await DashboardCards.DefaultAsync(client);
        var card = await DashboardCards.AddAsync(factory, id, CardType.LatestArticles, new Dictionary<string, string> { ["count"] = "3" });

        using var response = await client.GetAsync(DashboardCards.Data(id, card), TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var data = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal(DataKeys, DashboardCards.Keys(data));
        Assert.Equal(("latest_articles", "ready", card), (data.GetProperty("type").GetString(), data.GetProperty("state").GetString(), data.GetProperty("card_id").GetString()));
        var articles = data.GetProperty("articles").EnumerateArray().ToList();
        Assert.Equal(
            ["Toronto youth pastors challenge congregations to 100 km in March", "Grace Barbell Club opens Saturday morning lifting for beginners", "Faithful Fuel: a dietitian on fasting and training in Advent"],
            articles.Select(item => item.GetProperty("title").GetString()));
        Assert.Equal(["needs_review", "published", "published"], articles.Select(item => item.GetProperty("status").GetString()));
        var grace = articles[1];
        Assert.Equal(ArticleKeys, DashboardCards.Keys(grace));
        Assert.Matches("^art_[a-z2-7]{12}$", grace.GetProperty("id").GetString());
        Assert.Equal("Grace Barbell Club", grace.GetProperty("organization").GetString());
        Assert.Equal("Toronto", grace.GetProperty("region").GetString());
        Assert.Equal(now.AddMinutes(-44), grace.GetProperty("listed_at").GetDateTimeOffset());
        Assert.Equal("https://gracebarbell.ca/news/saturday", grace.GetProperty("url").GetString());
        Assert.Equal(JsonValueKind.Null, articles[0].GetProperty("organization").ValueKind);
        Assert.Equal("Mississauga", articles[2].GetProperty("region").GetString());
    }

    [Fact]
    public async Task Given_no_article_needs_review_When_a_needs_review_card_is_read_Then_it_is_empty()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var now = factory.Time.GetUtcNow();
        await using (var store = TestStore.Open(factory.Store))
        {
            store.Articles.Add(Collect("Published news", "https://example.org/news", "toronto", PublicationStatus.Published, now.AddHours(-1), null));
            await store.SaveChangesAsync(TestContext.Current.CancellationToken);
        }

        var (id, _) = await DashboardCards.DefaultAsync(client);
        var card = await DashboardCards.AddAsync(factory, id, CardType.LatestArticles, new Dictionary<string, string> { ["status"] = "needs_review" });

        var data = await client.GetFromJsonAsync<JsonElement>(DashboardCards.Data(id, card), TestContext.Current.CancellationToken);

        Assert.Equal(DataKeys, DashboardCards.Keys(data));
        Assert.Equal("empty", data.GetProperty("state").GetString());
        Assert.Equal(0, data.GetProperty("articles").GetArrayLength());
    }

    private static Article Collect(string title, string url, string region, PublicationStatus status, DateTimeOffset at, Organization? organization) =>
        Article.Collect(new ArticleFacts(url, title, "All welcome.", "community", region, [], null, 0.70m, status), organization, 1, "Example feed", at);
}
