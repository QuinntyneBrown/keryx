using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Keryx.Api.Tests.Fakes;
using Keryx.Api.Tests.Session;
using Keryx.Domain.Catalogue;
using Keryx.Domain.Collection;

namespace Keryx.Api.Tests.Dashboards;

// Acceptance Test
// Traces to: L2-102 AC2, AC3, AC7; L2-106 AC1, AC4; L2-100 AC2 ("Next event", any region)
// Description: The default dashboard's "Next event" reads the served event in any region that
// starts soonest and has not ended, with its place, region, category, organization and where and
// when it was first seen; with none it is empty and its event is null.
public sealed class LatestEventCardDataTests
{
    private static readonly string[] DataKeys = ["card_id", "event", "read_at", "state", "type"];
    private static readonly string[] EventKeys =
    [
        "category", "ends_at", "first_seen_at", "id", "organization", "place", "region", "source_name", "source_url",
        "starts_at", "time_zone", "title",
    ];

    [Fact]
    public async Task Given_events_past_hidden_and_ahead_When_Next_event_is_read_Then_it_is_the_served_one_starting_soonest()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var now = factory.Time.GetUtcNow();
        var seen = now.AddDays(-4);
        await using (var store = TestStore.Open(factory.Store))
        {
            var walk = Organization.Named("Harbourfront Prayer Walk", "toronto", "https://harbourfrontprayerwalk.ca", 1, "Harbourfront Prayer Walk", seen);
            var published = Collect("https://harbourfrontprayerwalk.ca/advent", PublicationStatus.Published, seen);
            var hidden = Collect("https://example.org/hidden", PublicationStatus.Hidden, seen);
            store.Articles.AddRange(published, hidden);
            store.Events.AddRange(
                Event("Harbourfront Prayer Walk: Advent at the Lake", "https://harbourfrontprayerwalk.ca/advent", walk, published,
                    now.AddHours(16), now.AddHours(17.5), "Harbourfront Centre, 235 Queens Quay W, Toronto", "toronto", seen),
                Event("Saturday run", "https://example.org/run", null, published, now.AddDays(3), null, "High Park", "toronto", seen),
                Event("Last week's walk", "https://example.org/past", null, published, now.AddDays(-7), now.AddDays(-7).AddHours(2), "Don Valley", "toronto", seen),
                Event("Hidden gathering", "https://example.org/hidden", null, hidden, now.AddHours(1), null, "Somewhere", "toronto", seen));
            await store.SaveChangesAsync(TestContext.Current.CancellationToken);
        }

        var (id, cards) = await DefaultAsync(client);

        using var response = await client.GetAsync(Data(id, cards[0]), TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var data = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal(DataKeys, Keys(data));
        Assert.Equal(("latest_event", "ready", cards[0]), (data.GetProperty("type").GetString(), data.GetProperty("state").GetString(), data.GetProperty("card_id").GetString()));
        var found = data.GetProperty("event");
        Assert.Equal(EventKeys, Keys(found));
        Assert.Matches("^evt_[a-z2-7]{12}$", found.GetProperty("id").GetString());
        Assert.Equal("Harbourfront Prayer Walk: Advent at the Lake", found.GetProperty("title").GetString());
        Assert.Equal(now.AddHours(16), found.GetProperty("starts_at").GetDateTimeOffset());
        Assert.Equal(now.AddHours(17.5), found.GetProperty("ends_at").GetDateTimeOffset());
        Assert.Equal("America/Toronto", found.GetProperty("time_zone").GetString());
        Assert.Equal("Harbourfront Centre, 235 Queens Quay W, Toronto", found.GetProperty("place").GetString());
        Assert.Equal("Toronto", found.GetProperty("region").GetString());
        Assert.Equal("Events", found.GetProperty("category").GetString());
        Assert.Equal("Harbourfront Prayer Walk", found.GetProperty("organization").GetString());
        Assert.Equal("Example feed", found.GetProperty("source_name").GetString());
        Assert.Equal("https://harbourfrontprayerwalk.ca/advent", found.GetProperty("source_url").GetString());
        Assert.Equal(seen, found.GetProperty("first_seen_at").GetDateTimeOffset());
    }

    [Fact]
    public async Task Given_an_event_under_way_When_Next_event_is_read_Then_it_is_shown_until_it_ends()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var now = factory.Time.GetUtcNow();
        await using (var store = TestStore.Open(factory.Store))
        {
            var article = Collect("https://example.org/retreat", PublicationStatus.Published, now.AddDays(-2));
            store.Articles.Add(article);
            store.Events.AddRange(
                Event("Advent retreat", "https://example.org/retreat", null, article, now.AddHours(-2), now.AddHours(4), "Ajax", "ajax", now.AddDays(-2)),
                Event("Saturday run", "https://example.org/run", null, article, now.AddDays(1), null, "High Park", "toronto", now.AddDays(-2)));
            await store.SaveChangesAsync(TestContext.Current.CancellationToken);
        }

        var (id, cards) = await DefaultAsync(client);

        var found = (await client.GetFromJsonAsync<JsonElement>(Data(id, cards[0]), TestContext.Current.CancellationToken)).GetProperty("event");

        Assert.Equal("Advent retreat", found.GetProperty("title").GetString());
        Assert.Equal("Ajax", found.GetProperty("region").GetString());
        Assert.Equal(JsonValueKind.Null, found.GetProperty("organization").ValueKind);
    }

    [Fact]
    public async Task Given_no_event_ahead_When_Next_event_is_read_Then_it_is_empty_with_no_event()
    {
        using var factory = new ApiFactory();
        using var client = await StaffClient.OpenAsync(factory);
        var (id, cards) = await DefaultAsync(client);

        var data = await client.GetFromJsonAsync<JsonElement>(Data(id, cards[0]), TestContext.Current.CancellationToken);

        Assert.Equal(DataKeys, Keys(data));
        Assert.Equal("empty", data.GetProperty("state").GetString());
        Assert.Equal(JsonValueKind.Null, data.GetProperty("event").ValueKind);
    }

    private static Article Collect(string url, PublicationStatus status, DateTimeOffset at) =>
        Article.Collect(new ArticleFacts(url, "Article", "All welcome.", "events", "toronto", [], null, 0.70m, status), null, 1, "Example feed", at);

    private static EventRecord Event(string title, string url, Organization? organization, Article article, DateTimeOffset startsAt,
        DateTimeOffset? endsAt, string place, string region, DateTimeOffset seen) =>
        EventRecord.From(
            new EventFacts(url, title, new EventTime(startsAt, "America/Toronto"), endsAt, place, region, 0.70m, PublicationStatus.Published),
            organization, article, 1, "Example feed", seen);

    private static Uri Data(string id, string cardId) => new($"/admin/v1/dashboards/{id}/cards/{cardId}/data", UriKind.Relative);

    private static async Task<(string Id, List<string> Cards)> DefaultAsync(HttpClient client)
    {
        var page = await client.GetFromJsonAsync<JsonElement>(new Uri("/admin/v1/dashboards", UriKind.Relative), TestContext.Current.CancellationToken);
        var id = page.GetProperty("default_id").GetString()!;
        var dashboard = await client.GetFromJsonAsync<JsonElement>(new Uri($"/admin/v1/dashboards/{id}", UriKind.Relative), TestContext.Current.CancellationToken);
        return (id, [.. dashboard.GetProperty("cards").EnumerateArray().Select(card => card.GetProperty("id").GetString()!)]);
    }

    private static IEnumerable<string> Keys(JsonElement element) =>
        element.EnumerateObject().Select(property => property.Name).Order(StringComparer.Ordinal);
}
