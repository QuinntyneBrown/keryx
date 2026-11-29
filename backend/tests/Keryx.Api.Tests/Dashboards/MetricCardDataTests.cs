using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Keryx.Api.Tests.Fakes;
using Keryx.Api.Tests.Session;
using Keryx.Domain.Catalogue;
using Keryx.Domain.Clients;
using Keryx.Domain.Collection;

namespace Keryx.Api.Tests.Dashboards;

// Acceptance Test
// Traces to: L2-106 AC1, AC5; L2-102 AC4; L2-100 AC5; ADR 0021
// Description: Each metric card of the default dashboard reads its own data by the dashboard's
// and card's ids, from its saved settings: one number for the window ending now and the number
// for the window before, or, for a count now, one number with no window. Another person's
// dashboard or an unknown card is not found; a type with no data yet is 501.
public sealed class MetricCardDataTests
{
    private static readonly Uri List = new("/admin/v1/dashboards", UriKind.Relative);
    private static readonly string[] DataKeys = ["card_id", "metric", "read_at", "state", "type"];
    private static readonly string[] MetricKeys = ["name", "previous", "value", "window"];

    [Fact]
    public async Task Given_articles_collected_today_and_yesterday_When_New_articles_is_read_Then_it_counts_each_24_hours()
    {
        using var factory = new ApiFactory();
        using var client = await StaffClient.OpenAsync(factory);
        var now = factory.Time.GetUtcNow();
        await CollectAsync(factory, PublicationStatus.Published, now.AddHours(-1), now.AddHours(-5), now.AddHours(-23));
        await CollectAsync(factory, PublicationStatus.NeedsReview, now.AddHours(-30));
        var (id, cards) = await DefaultAsync(client);

        using var response = await client.GetAsync(Data(id, cards[1]), TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("no-store", response.Headers.CacheControl?.ToString());
        var data = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal(DataKeys, Keys(data));
        Assert.Equal(cards[1], data.GetProperty("card_id").GetString());
        Assert.Equal("metric", data.GetProperty("type").GetString());
        Assert.Equal("ready", data.GetProperty("state").GetString());
        Assert.Equal(now, data.GetProperty("read_at").GetDateTimeOffset());
        var metric = data.GetProperty("metric");
        Assert.Equal(MetricKeys, Keys(metric));
        Assert.Equal(("new_articles", 3, 1, "24h"), (metric.GetProperty("name").GetString(), metric.GetProperty("value").GetInt32(),
            metric.GetProperty("previous").GetInt32(), metric.GetProperty("window").GetString()));
    }

    [Fact]
    public async Task Given_articles_needing_review_When_Needs_review_is_read_Then_it_is_the_count_now_with_no_window_or_previous()
    {
        using var factory = new ApiFactory();
        using var client = await StaffClient.OpenAsync(factory);
        var now = factory.Time.GetUtcNow();
        await CollectAsync(factory, PublicationStatus.NeedsReview, now.AddHours(-2), now.AddDays(-40));
        await CollectAsync(factory, PublicationStatus.Published, now.AddHours(-3));
        var (id, cards) = await DefaultAsync(client);

        var data = await client.GetFromJsonAsync<JsonElement>(Data(id, cards[2]), TestContext.Current.CancellationToken);

        var metric = data.GetProperty("metric");
        Assert.Equal(MetricKeys, Keys(metric));
        Assert.Equal("needs_review", metric.GetProperty("name").GetString());
        Assert.Equal(2, metric.GetProperty("value").GetInt32());
        Assert.Equal(JsonValueKind.Null, metric.GetProperty("previous").ValueKind);
        Assert.Equal(JsonValueKind.Null, metric.GetProperty("window").ValueKind);
    }

    [Fact]
    public async Task Given_nothing_collected_and_no_calls_When_the_metrics_are_read_Then_each_is_zero_not_empty()
    {
        using var factory = new ApiFactory();
        using var client = await StaffClient.OpenAsync(factory);
        var (id, cards) = await DefaultAsync(client);

        foreach (var (index, name, window) in new[] { (7, "upcoming_events", "30d"), (8, "api_requests", "24h") })
        {
            var data = await client.GetFromJsonAsync<JsonElement>(Data(id, cards[index]), TestContext.Current.CancellationToken);

            Assert.Equal("ready", data.GetProperty("state").GetString());
            var metric = data.GetProperty("metric");
            Assert.Equal((name, 0, 0, window), (metric.GetProperty("name").GetString(), metric.GetProperty("value").GetInt32(),
                metric.GetProperty("previous").GetInt32(), metric.GetProperty("window").GetString()));
        }
    }

    [Fact]
    public async Task Given_calls_this_day_and_the_day_before_When_API_requests_is_read_Then_it_sums_each_24_hours()
    {
        using var factory = new ApiFactory();
        using var client = await StaffClient.OpenAsync(factory);
        var hour = ApiUsageHour.HourOf(factory.Time.GetUtcNow());
        await using (var store = TestStore.Open(factory.Store))
        {
            var product = ApiClient.Create("Christian Fitness", ["events:read"], "kx_live_000000000000000000000000", new string('0', 64), hour);
            store.ApiClients.Add(product);
            await store.SaveChangesAsync(TestContext.Current.CancellationToken);
            foreach (var (start, requests) in new[] { (hour, 40), (hour.AddHours(-23), 2), (hour.AddHours(-24), 7), (hour.AddHours(-48), 100) })
            {
                var usage = ApiUsageHour.Start(product.Id, start);
                usage.Add(requests, 0, new int[LatencyBuckets.Count]);
                store.ApiUsageHours.Add(usage);
            }

            await store.SaveChangesAsync(TestContext.Current.CancellationToken);
        }

        var (id, cards) = await DefaultAsync(client);

        var metric = (await client.GetFromJsonAsync<JsonElement>(Data(id, cards[8]), TestContext.Current.CancellationToken)).GetProperty("metric");

        Assert.Equal((42, 7), (metric.GetProperty("value").GetInt32(), metric.GetProperty("previous").GetInt32()));
    }

    [Fact]
    public async Task Given_every_card_of_the_default_dashboard_When_its_data_is_read_Then_each_answers_200()
    {
        using var factory = new ApiFactory();
        // The collection card reads the schedule, which the seeded settings give.
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, cards) = await DefaultAsync(client);

        // Every type has a reader since journey 31, live collection last (ADR 0021).
        var statuses = new List<(int Place, HttpStatusCode Status)>();
        foreach (var (card, place) in cards.Select((card, place) => (card, place)))
        {
            using var response = await client.GetAsync(Data(id, card), TestContext.Current.CancellationToken);
            statuses.Add((place, response.StatusCode));
        }

        Assert.Equal(cards.Select((_, place) => (place, HttpStatusCode.OK)), statuses);
    }

    [Fact]
    public async Task Given_an_unknown_card_When_its_data_is_read_Then_it_is_404_card_not_found()
    {
        using var factory = new ApiFactory();
        using var client = await StaffClient.OpenAsync(factory);
        var (id, _) = await DefaultAsync(client);

        await AssertProblemAsync(client, Data(id, "crd_aaaaaaaaaaaa"), HttpStatusCode.NotFound, "card_not_found");
    }

    [Fact]
    public async Task Given_another_staff_members_card_When_its_data_is_read_Then_it_is_404_dashboard_not_found()
    {
        using var factory = new ApiFactory();
        using var owner = await StaffClient.OpenAsync(factory, "staff-first");
        var (id, cards) = await DefaultAsync(owner);
        using var client = await StaffClient.OpenAsync(factory, "staff-second");

        await AssertProblemAsync(client, Data(id, cards[1]), HttpStatusCode.NotFound, "dashboard_not_found");
    }

    private static async Task AssertProblemAsync(HttpClient client, Uri uri, HttpStatusCode status, string code)
    {
        using var response = await client.GetAsync(uri, TestContext.Current.CancellationToken);

        Assert.Equal(status, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal(code, problem.GetProperty("code").GetString());
    }

    private static Uri Data(string id, string cardId) => new($"/admin/v1/dashboards/{id}/cards/{cardId}/data", UriKind.Relative);

    /// <summary>The caller's default dashboard and its cards' ids, in order.</summary>
    private static async Task<(string Id, List<string> Cards)> DefaultAsync(HttpClient client)
    {
        var page = await client.GetFromJsonAsync<JsonElement>(List, TestContext.Current.CancellationToken);
        var id = page.GetProperty("default_id").GetString()!;
        var dashboard = await client.GetFromJsonAsync<JsonElement>(new Uri($"/admin/v1/dashboards/{id}", UriKind.Relative), TestContext.Current.CancellationToken);
        return (id, [.. dashboard.GetProperty("cards").EnumerateArray().Select(card => card.GetProperty("id").GetString()!)]);
    }

    private static async Task CollectAsync(ApiFactory factory, PublicationStatus status, params DateTimeOffset[] collectedAt)
    {
        await using var store = TestStore.Open(factory.Store);
        store.Articles.AddRange(collectedAt.Select((at, i) => Article.Collect(
            new ArticleFacts($"https://example.org/{status}/{at.UtcTicks}/{i}", $"Article {i}", "All welcome.", "events", "toronto", [], null, 0.70m, status),
            null, 1, "Example feed", at)));
        await store.SaveChangesAsync(TestContext.Current.CancellationToken);
    }

    private static IEnumerable<string> Keys(JsonElement element) =>
        element.EnumerateObject().Select(property => property.Name).Order(StringComparer.Ordinal);
}
