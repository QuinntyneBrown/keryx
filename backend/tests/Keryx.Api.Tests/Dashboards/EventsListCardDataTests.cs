using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Keryx.Api.Tests.Fakes;
using Keryx.Api.Tests.Session;
using Keryx.Domain.Catalogue;
using Keryx.Domain.Collection;

namespace Keryx.Api.Tests.Dashboards;

// Acceptance Test
// Traces to: L2-102 AC2, AC7; L2-106 AC1, AC4, AC5; L2-100 AC2 ("Upcoming events · 7 days", 5 events)
// Description: The default dashboard's "Upcoming events · 7 days" reads the served events starting
// in the next 7 days, soonest first, at most its count of 5, each with its start, zone, place and
// source link; with none it is empty, its list is empty and it names no region.
public sealed class EventsListCardDataTests
{
    private const int EventsCard = 4;
    private static readonly string[] DataKeys = ["card_id", "events", "read_at", "region", "state", "type"];
    private static readonly string[] EventKeys = ["id", "place", "source_url", "starts_at", "time_zone", "title"];

    [Fact]
    public async Task Given_events_this_week_and_beyond_When_the_list_is_read_Then_it_is_the_five_served_ones_starting_soonest()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var now = factory.Time.GetUtcNow();
        var seen = now.AddDays(-4);
        await using (var store = TestStore.Open(factory.Store))
        {
            var published = Collect("https://example.org/published", PublicationStatus.Published, seen);
            var hidden = Collect("https://example.org/hidden", PublicationStatus.Hidden, seen);
            store.Articles.AddRange(published, hidden);
            store.Events.AddRange(
                Event("Torch Athletics Youth Basketball Night", "https://torchathletics.ca/youth", published, now.AddDays(5), "Torch Athletics, Brampton"),
                Event("Harbourfront Prayer Walk: Advent at the Lake", "https://harbourfrontprayerwalk.ca/advent", published, now.AddHours(16), "Harbourfront Centre, Toronto"),
                Event("Shepherd’s 5K Advent Run", "https://example.org/5k", published, now.AddDays(2), "High Park, Toronto"),
                Event("Kingdom Strong Saturday WOD & Devotional", "https://example.org/wod", published, now.AddDays(1), "Kingdom Strong CrossFit, Vaughan"),
                Event("Temple Fit Women’s Bootcamp", "https://example.org/bootcamp", published, now.AddDays(3), "Temple Fit, Markham"),
                Event("Covenant Cycling Advent Ride", "https://example.org/ride", published, now.AddDays(6), "Oakville"),
                Event("Next month's retreat", "https://example.org/retreat", published, now.AddDays(8), "Ajax"),
                Event("Last week's walk", "https://example.org/past", published, now.AddDays(-7), "Don Valley"),
                Event("Hidden gathering", "https://example.org/hidden", hidden, now.AddHours(1), "Somewhere"));
            await store.SaveChangesAsync(TestContext.Current.CancellationToken);
        }

        var (id, cards) = await DashboardCards.DefaultAsync(client);

        using var response = await client.GetAsync(DashboardCards.Data(id, cards[EventsCard]), TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var data = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal(DataKeys, DashboardCards.Keys(data));
        Assert.Equal(("events_list", "ready", cards[EventsCard]), (data.GetProperty("type").GetString(), data.GetProperty("state").GetString(), data.GetProperty("card_id").GetString()));
        Assert.Equal(JsonValueKind.Null, data.GetProperty("region").ValueKind);
        var events = data.GetProperty("events").EnumerateArray().ToList();
        Assert.Equal(
            ["Harbourfront Prayer Walk: Advent at the Lake", "Kingdom Strong Saturday WOD & Devotional", "Shepherd’s 5K Advent Run", "Temple Fit Women’s Bootcamp", "Torch Athletics Youth Basketball Night"],
            events.Select(item => item.GetProperty("title").GetString()));
        var first = events[0];
        Assert.Equal(EventKeys, DashboardCards.Keys(first));
        Assert.Matches("^evt_[a-z2-7]{12}$", first.GetProperty("id").GetString());
        Assert.Equal(now.AddHours(16), first.GetProperty("starts_at").GetDateTimeOffset());
        Assert.Equal("America/Toronto", first.GetProperty("time_zone").GetString());
        Assert.Equal("Harbourfront Centre, Toronto", first.GetProperty("place").GetString());
        Assert.Equal("https://harbourfrontprayerwalk.ca/advent", first.GetProperty("source_url").GetString());
    }

    [Fact]
    public async Task Given_no_event_this_week_When_the_list_is_read_Then_it_is_empty_with_no_events()
    {
        using var factory = new ApiFactory();
        using var client = await StaffClient.OpenAsync(factory);
        var (id, cards) = await DashboardCards.DefaultAsync(client);

        var data = await client.GetFromJsonAsync<JsonElement>(DashboardCards.Data(id, cards[EventsCard]), TestContext.Current.CancellationToken);

        Assert.Equal(DataKeys, DashboardCards.Keys(data));
        Assert.Equal("empty", data.GetProperty("state").GetString());
        Assert.Equal(0, data.GetProperty("events").GetArrayLength());
    }

    private static Article Collect(string url, PublicationStatus status, DateTimeOffset at) =>
        Article.Collect(new ArticleFacts(url, "Article", "All welcome.", "events", "toronto", [], null, 0.70m, status), null, 1, "Example feed", at);

    private static EventRecord Event(string title, string url, Article article, DateTimeOffset startsAt, string place) =>
        EventRecord.From(
            new EventFacts(url, title, new EventTime(startsAt, "America/Toronto"), null, place, "toronto", 0.70m, PublicationStatus.Published),
            null, article, 1, "Example feed", startsAt.AddDays(-10));
}
