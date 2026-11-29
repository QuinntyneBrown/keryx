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
// Traces to: L2-112 AC3; L2-106 AC5; decision 27
// Description: Every card type that lists items serves each item with an absolute http(s) link
// to its source, always: a record whose stored link is anything else (written past ingestion,
// which refuses it) is left out of the card, and the others are served in its place; a failing
// source whose address is not http(s) is listed with no site.
public sealed class CardItemLinksTests
{
    private const string Bad = "javascript:alert(1)";

    [Fact]
    public async Task Given_the_next_event_has_no_http_link_When_Next_event_is_read_Then_it_is_the_next_event_that_has_one()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, now) = await DashboardAsync(factory, client);
        await using (var store = TestStore.Open(factory.Store))
        {
            var article = Collect("Article", "https://example.org/article", 1, now.AddDays(-4));
            store.Articles.Add(article);
            store.Events.AddRange(
                Event("Javascript walk", Bad, article, now.AddHours(1)),
                Event("Harbourfront Prayer Walk", "https://harbourfrontprayerwalk.ca/advent", article, now.AddHours(16)));
            await store.SaveChangesAsync(TestContext.Current.CancellationToken);
        }

        var card = await DashboardCards.AddAsync(factory, id, CardType.LatestEvent, new Dictionary<string, string>());
        var data = await ReadAsync(client, id, card);

        var item = data.GetProperty("event");
        Assert.Equal("Harbourfront Prayer Walk", item.GetProperty("title").GetString());
        AssertWeb(item, "source_url");
    }

    [Fact]
    public async Task Given_an_event_with_no_http_link_When_Upcoming_events_is_read_Then_it_lists_only_those_that_have_one()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, now) = await DashboardAsync(factory, client);
        await using (var store = TestStore.Open(factory.Store))
        {
            var article = Collect("Article", "https://example.org/article", 1, now.AddDays(-4));
            store.Articles.Add(article);
            store.Events.AddRange(
                Event("Javascript walk", Bad, article, now.AddHours(1)),
                Event("Harbourfront Prayer Walk", "https://harbourfrontprayerwalk.ca/advent", article, now.AddHours(16)),
                Event("Shepherd’s 5K Advent Run", "http://shepherds5k.ca/advent", article, now.AddDays(2)));
            await store.SaveChangesAsync(TestContext.Current.CancellationToken);
        }

        var card = await DashboardCards.AddAsync(factory, id, CardType.EventsList, new Dictionary<string, string> { ["count"] = "3" });
        var events = (await ReadAsync(client, id, card)).GetProperty("events").EnumerateArray().ToList();

        Assert.Equal(["Harbourfront Prayer Walk", "Shepherd’s 5K Advent Run"], events.Select(item => item.GetProperty("title").GetString()));
        Assert.All(events, item => AssertWeb(item, "source_url"));
    }

    [Fact]
    public async Task Given_the_newest_article_has_no_http_link_When_Latest_articles_is_read_Then_its_count_is_made_of_those_that_have_one()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, now) = await DashboardAsync(factory, client);
        await using (var store = TestStore.Open(factory.Store))
        {
            store.Articles.AddRange(
                Collect("Javascript news", Bad, 1, now.AddMinutes(-1)),
                Collect("Grace Barbell Club opens Saturday lifting", "https://gracebarbell.ca/news/saturday", 1, now.AddMinutes(-44)),
                Collect("Faithful Fuel on fasting and training", "https://faithfulfuel.ca/advent", 1, now.AddHours(-2)),
                Collect("Covenant Cycling plans a spring ride", "http://covenantcycling.ca/spring", 1, now.AddHours(-5)));
            await store.SaveChangesAsync(TestContext.Current.CancellationToken);
        }

        var card = await DashboardCards.AddAsync(factory, id, CardType.LatestArticles, new Dictionary<string, string> { ["count"] = "3" });
        var articles = (await ReadAsync(client, id, card)).GetProperty("articles").EnumerateArray().ToList();

        Assert.Equal(
            ["Grace Barbell Club opens Saturday lifting", "Faithful Fuel on fasting and training", "Covenant Cycling plans a spring ride"],
            articles.Select(item => item.GetProperty("title").GetString()));
        Assert.All(articles, item => AssertWeb(item, "url"));
    }

    [Fact]
    public async Task Given_a_source_article_with_no_http_link_When_its_Source_feed_is_read_Then_it_lists_only_those_that_have_one()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, now) = await DashboardAsync(factory, client);
        var source = await AddSourceAsync(factory, SourceKind.Rss, "https://gracebarbell.ca/feed", "Grace Barbell Club", "toronto");
        var sourceId = await InternalIdAsync(factory, source);
        await using (var store = TestStore.Open(factory.Store))
        {
            store.Articles.AddRange(
                Collect("Javascript news", Bad, sourceId, now.AddMinutes(-1)),
                Collect("Grace Barbell Club opens Saturday lifting", "https://gracebarbell.ca/news/saturday", sourceId, now.AddMinutes(-44)),
                Collect("Grace Barbell Club Christmas deadlift", "http://gracebarbell.ca/news/deadlift", sourceId, now.AddHours(-2)));
            await store.SaveChangesAsync(TestContext.Current.CancellationToken);
        }

        var card = await DashboardCards.AddAsync(factory, id, CardType.SourceFeed, new Dictionary<string, string> { ["source"] = source });
        var items = (await ReadAsync(client, id, card)).GetProperty("items").EnumerateArray().ToList();

        Assert.Equal(["Grace Barbell Club opens Saturday lifting", "Grace Barbell Club Christmas deadlift"], items.Select(item => item.GetProperty("title").GetString()));
        Assert.All(items, item => AssertWeb(item, "url"));
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task Given_an_item_with_no_http_link_When_Live_collection_is_read_during_or_after_a_run_Then_it_lists_only_those_that_have_one(bool running)
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, now) = await DashboardAsync(factory, client);
        await using (var store = TestStore.Open(factory.Store))
        {
            var run = Run.Start(RunWorker.Collection, RunTrigger.Schedule, now.AddMinutes(-10));
            if (!running)
            {
                run.Finish(new RunCounts(), now.AddMinutes(-5));
            }

            store.Runs.Add(run);
            await store.SaveChangesAsync(TestContext.Current.CancellationToken);
            if (running)
            {
                store.StagedArticles.AddRange(
                    Staged(run, "Javascript news", Bad, now.AddMinutes(-7)),
                    Staged(run, "Grace Barbell Club opens Saturday lifting", "https://gracebarbell.ca/news/saturday", now.AddMinutes(-8)),
                    Staged(run, "Grace Barbell Club Christmas deadlift", "http://gracebarbell.ca/news/deadlift", now.AddMinutes(-9)));
            }
            else
            {
                store.Articles.AddRange(
                    Collect("Javascript news", Bad, 1, now.AddMinutes(-7)),
                    Collect("Grace Barbell Club opens Saturday lifting", "https://gracebarbell.ca/news/saturday", 1, now.AddMinutes(-8)),
                    Collect("Grace Barbell Club Christmas deadlift", "http://gracebarbell.ca/news/deadlift", 1, now.AddMinutes(-9)));
            }

            await store.SaveChangesAsync(TestContext.Current.CancellationToken);
        }

        var card = await DashboardCards.AddAsync(factory, id, CardType.LiveFeed, new Dictionary<string, string>());
        var items = (await ReadAsync(client, id, card)).GetProperty("items").EnumerateArray().ToList();

        Assert.Equal(["Grace Barbell Club opens Saturday lifting", "Grace Barbell Club Christmas deadlift"], items.Select(item => item.GetProperty("title").GetString()));
        Assert.All(items, item => AssertWeb(item, "url"));
    }

    [Fact]
    public async Task Given_a_failing_source_whose_address_is_not_http_When_Failing_sources_is_read_Then_it_is_listed_with_no_site()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, now) = await DashboardAsync(factory, client);
        var odd = await AddSourceAsync(factory, SourceKind.Rss, "https://odd.example.org/feed", "Odd Address Gym", "toronto");
        var good = await AddSourceAsync(factory, SourceKind.Website, "https://gracebarbell.ca/events", "Grace Barbell Club", "toronto");
        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<KeryxDbContext>();
            foreach (var source in await db.Sources.Where(source => source.PublicId == odd || source.PublicId == good).ToListAsync(TestContext.Current.CancellationToken))
            {
                source.RecordFetchFailed(now.AddHours(-1), "failed");
                if (source.PublicId == odd)
                {
                    db.Entry(source).Property(row => row.Address).CurrentValue = Bad;
                }
            }

            await db.SaveChangesAsync(TestContext.Current.CancellationToken);
        }

        var card = await DashboardCards.AddAsync(factory, id, CardType.SourceHealth, new Dictionary<string, string>());
        var sources = (await ReadAsync(client, id, card)).GetProperty("sources").EnumerateArray().ToList();

        Assert.Equal(["Grace Barbell Club", "Odd Address Gym"], sources.Select(source => source.GetProperty("source_name").GetString()));
        AssertWeb(sources[0], "site_url");
        Assert.Equal(JsonValueKind.Null, sources[1].GetProperty("site_url").ValueKind);
    }

    private static async Task<(string Id, DateTimeOffset Now)> DashboardAsync(ApiFactory factory, HttpClient client)
    {
        var (id, _) = await DashboardCards.DefaultAsync(client);
        return (id, factory.Time.GetUtcNow());
    }

    private static async Task<JsonElement> ReadAsync(HttpClient client, string id, string card) =>
        await client.GetFromJsonAsync<JsonElement>(DashboardCards.Data(id, card), TestContext.Current.CancellationToken);

    /// <summary>The field holds an absolute http or https URL (L2-112 AC3).</summary>
    private static void AssertWeb(JsonElement item, string field)
    {
        var value = item.GetProperty(field).GetString();
        Assert.True(Uri.TryCreate(value, UriKind.Absolute, out var uri) && uri.Scheme is "http" or "https", $"{field} {value} is not an absolute http(s) URL.");
    }

    private static async Task<long> InternalIdAsync(ApiFactory factory, string publicId)
    {
        await using var scope = factory.Services.CreateAsyncScope();
        return await scope.ServiceProvider.GetRequiredService<KeryxDbContext>().Sources
            .Where(source => source.PublicId == publicId).Select(source => source.Id).SingleAsync(TestContext.Current.CancellationToken);
    }

    private static ArticleFacts Facts(string title, string url) =>
        new(url, title, "All welcome.", "community", "toronto", [], null, 0.70m, PublicationStatus.Published);

    private static Article Collect(string title, string url, long sourceId, DateTimeOffset at) =>
        Article.Collect(Facts(title, url), null, sourceId, "Example feed", at);

    private static StagedArticle Staged(Run run, string title, string url, DateTimeOffset at) =>
        StagedArticle.Of(run.Id, StagedAction.Add, null, 1, "Example feed", Facts(title, url), at);

    private static EventRecord Event(string title, string url, Article article, DateTimeOffset startsAt) =>
        EventRecord.From(
            new EventFacts(url, title, new EventTime(startsAt, "America/Toronto"), null, "Toronto", "toronto", 0.70m, PublicationStatus.Published),
            null, article, 1, "Example feed", startsAt.AddDays(-10));
}
