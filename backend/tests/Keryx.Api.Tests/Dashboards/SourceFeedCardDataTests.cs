using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Keryx.Api.Tests.Fakes;
using Keryx.Api.Tests.Session;
using Keryx.Domain.Catalogue;
using Keryx.Domain.Collection;
using Keryx.Domain.Dashboards;
using Keryx.Domain.Sources;
using Keryx.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using static Keryx.Api.Tests.Runs.CollectionRuns;

namespace Keryx.Api.Tests.Dashboards;

// Acceptance Test
// Traces to: L2-102 AC2, AC6, AC7; L2-106 AC1, AC4, AC5; L2-100 AC5 (the made title)
// Description: A source feed card reads its source's articles, newest first and at most its count,
// each with its title, when it was listed and its link; the dashboard read names the source, which
// is the card's made title. Once its source is removed the card is source_removed and keeps the
// name; once the source no longer exists at all its name is null and the dashboard read gives none.
public sealed class SourceFeedCardDataTests
{
    private static readonly string[] DataKeys = ["card_id", "items", "read_at", "source", "state", "type"];
    private static readonly string[] ItemKeys = ["id", "listed_at", "title", "url"];
    private static readonly string[] SourceKeys = ["id", "name"];

    [Fact]
    public async Task Given_a_source_with_five_articles_When_a_card_of_three_is_read_Then_it_is_the_three_newest_of_that_source()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var now = factory.Time.GetUtcNow();
        var grace = await SourceAsync(factory, "https://gracebarbell.ca/feed", "Grace Barbell Club");
        var other = await SourceAsync(factory, "https://templefit.ca/feed", "Temple Fit");
        await using (var store = TestStore.Open(factory.Store))
        {
            store.Articles.AddRange(
                Collect("Our Advent strength and scripture series starts Dec 1", "https://gracebarbell.ca/news/advent", grace.Id, now.AddDays(-1)),
                Collect("Grace Barbell Club opens Saturday morning lifting for beginners", "https://gracebarbell.ca/news/saturday", grace.Id, now.AddMinutes(-44)),
                Collect("Temple Fit adds a second women's bootcamp in Markham", "https://templefit.ca/bootcamp", other.Id, now.AddMinutes(-5)),
                Collect("Members raised $4,200 for the food bank deadlift-a-thon", "https://gracebarbell.ca/news/deadlift-a-thon", grace.Id, now.AddDays(-8)),
                Collect("Coach Sam's five lifts for beginners over forty", "https://gracebarbell.ca/news/five-lifts", grace.Id, now.AddDays(-5)));
            await store.SaveChangesAsync(TestContext.Current.CancellationToken);
        }

        var (id, _) = await DashboardCards.DefaultAsync(client);
        var card = await DashboardCards.AddAsync(factory, id, CardType.SourceFeed, new Dictionary<string, string> { ["source"] = grace.PublicId, ["count"] = "3" });

        using var response = await client.GetAsync(DashboardCards.Data(id, card), TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var data = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal(DataKeys, DashboardCards.Keys(data));
        Assert.Equal(("source_feed", "ready", card), (data.GetProperty("type").GetString(), data.GetProperty("state").GetString(), data.GetProperty("card_id").GetString()));
        var source = data.GetProperty("source");
        Assert.Equal(SourceKeys, DashboardCards.Keys(source));
        Assert.Equal((grace.PublicId, "Grace Barbell Club"), (source.GetProperty("id").GetString(), source.GetProperty("name").GetString()));
        var items = data.GetProperty("items").EnumerateArray().ToList();
        Assert.Equal(
            ["Grace Barbell Club opens Saturday morning lifting for beginners", "Our Advent strength and scripture series starts Dec 1", "Coach Sam's five lifts for beginners over forty"],
            items.Select(item => item.GetProperty("title").GetString()));
        Assert.Equal(ItemKeys, DashboardCards.Keys(items[0]));
        Assert.Matches("^art_[a-z2-7]{12}$", items[0].GetProperty("id").GetString());
        Assert.Equal(now.AddMinutes(-44), items[0].GetProperty("listed_at").GetDateTimeOffset());
        Assert.Equal("https://gracebarbell.ca/news/saturday", items[0].GetProperty("url").GetString());
        Assert.Equal("Grace Barbell Club", await SourceNameAsync(client, id, card));
    }

    [Fact]
    public async Task Given_a_source_with_no_articles_When_its_card_is_read_Then_it_is_empty()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var grace = await SourceAsync(factory, "https://gracebarbell.ca/feed", "Grace Barbell Club");
        var (id, _) = await DashboardCards.DefaultAsync(client);
        var card = await DashboardCards.AddAsync(factory, id, CardType.SourceFeed, new Dictionary<string, string> { ["source"] = grace.PublicId });

        var data = await client.GetFromJsonAsync<JsonElement>(DashboardCards.Data(id, card), TestContext.Current.CancellationToken);

        Assert.Equal("empty", data.GetProperty("state").GetString());
        Assert.Equal(0, data.GetProperty("items").GetArrayLength());
        Assert.Equal("Grace Barbell Club", data.GetProperty("source").GetProperty("name").GetString());
    }

    [Fact]
    public async Task Given_its_source_was_removed_When_the_card_is_read_Then_it_is_source_removed_and_keeps_the_name()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var now = factory.Time.GetUtcNow();
        var covenant = await SourceAsync(factory, "https://covenantcycling.ca/feed", "Covenant Cycling Collective");
        var (id, _) = await DashboardCards.DefaultAsync(client);
        var card = await DashboardCards.AddAsync(factory, id, CardType.SourceFeed, new Dictionary<string, string> { ["source"] = covenant.PublicId });
        await using (var store = TestStore.Open(factory.Store))
        {
            store.Articles.Add(Collect("Covenant Cycling Collective plans a spring charity ride", "https://covenantcycling.ca/spring", covenant.Id, now.AddHours(-5)));
            (await store.Sources.SingleAsync(source => source.Id == covenant.Id, TestContext.Current.CancellationToken)).Remove(now.AddHours(-1));
            await store.SaveChangesAsync(TestContext.Current.CancellationToken);
        }

        var data = await client.GetFromJsonAsync<JsonElement>(DashboardCards.Data(id, card), TestContext.Current.CancellationToken);

        Assert.Equal(DataKeys, DashboardCards.Keys(data));
        Assert.Equal("source_removed", data.GetProperty("state").GetString());
        Assert.Equal(0, data.GetProperty("items").GetArrayLength());
        Assert.Equal((covenant.PublicId, "Covenant Cycling Collective"), (data.GetProperty("source").GetProperty("id").GetString(), data.GetProperty("source").GetProperty("name").GetString()));
        Assert.Equal("Covenant Cycling Collective", await SourceNameAsync(client, id, card));
    }

    [Fact]
    public async Task Given_its_source_no_longer_exists_When_the_card_is_read_Then_it_is_source_removed_with_no_name()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, cards) = await DashboardCards.DefaultAsync(client);
        var card = await DashboardCards.AddAsync(factory, id, CardType.SourceFeed, new Dictionary<string, string> { ["source"] = "src_g7n3g7n3g7n3" });

        var data = await client.GetFromJsonAsync<JsonElement>(DashboardCards.Data(id, card), TestContext.Current.CancellationToken);

        Assert.Equal("source_removed", data.GetProperty("state").GetString());
        Assert.Equal("src_g7n3g7n3g7n3", data.GetProperty("source").GetProperty("id").GetString());
        Assert.Equal(JsonValueKind.Null, data.GetProperty("source").GetProperty("name").ValueKind);
        var dashboard = await client.GetFromJsonAsync<JsonElement>(new Uri($"/admin/v1/dashboards/{id}", UriKind.Relative), TestContext.Current.CancellationToken);
        // Only a source feed card whose source exists carries source_name; no other card ever does.
        Assert.All(dashboard.GetProperty("cards").EnumerateArray(), item => Assert.False(item.TryGetProperty("source_name", out _)));
        Assert.Equal(cards.Count + 1, dashboard.GetProperty("cards").GetArrayLength());
    }

    private static async Task<string?> SourceNameAsync(HttpClient client, string id, string cardId)
    {
        var dashboard = await client.GetFromJsonAsync<JsonElement>(new Uri($"/admin/v1/dashboards/{id}", UriKind.Relative), TestContext.Current.CancellationToken);
        var card = dashboard.GetProperty("cards").EnumerateArray().Single(item => item.GetProperty("id").GetString() == cardId);
        return card.TryGetProperty("source_name", out var name) ? name.GetString() : null;
    }

    private static async Task<(long Id, string PublicId)> SourceAsync(ApiFactory factory, string address, string name)
    {
        var id = await AddSourceAsync(factory, SourceKind.Rss, address, name, "toronto");
        await using var scope = factory.Services.CreateAsyncScope();
        var source = await scope.ServiceProvider.GetRequiredService<KeryxDbContext>().Sources
            .SingleAsync(source => source.PublicId == id, TestContext.Current.CancellationToken);
        return (source.Id, source.PublicId);
    }

    private static Article Collect(string title, string url, long sourceId, DateTimeOffset at) =>
        Article.Collect(new ArticleFacts(url, title, "All welcome.", "community", "toronto", [], null, 0.70m, PublicationStatus.Published), null, sourceId, "Feed", at);
}
