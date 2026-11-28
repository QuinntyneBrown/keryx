using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Keryx.Api.Tests.Session;
using Keryx.Application.Sources;
using static Keryx.Api.Tests.Consumer.ConsumerApi;
using static Keryx.Api.Tests.Runs.CollectionRuns;

namespace Keryx.Api.Tests.Catalogue;

// Acceptance Test
// Traces to: L2-099 AC1, AC2, AC3, AC4, AC5, AC7; L2-001; L2-009; L2-011; L2-016
// Description: Staff add a church's iCalendar calendar as a source; a run turns each event that
// has not ended into a served event and its article, and a rerun of the unchanged calendar
// changes nothing.
public sealed class CalendarSourceTests
{
    private const string Calendar = "https://littletrinity.example/events/?ical=1";
    private const string Regent = "https://littletrinity.example/event/running-club-regent-park/";
    private const string Park = "https://littletrinity.example/event/church-fitness-high-park/";
    private const string Past = "https://littletrinity.example/event/fall-faith-run/";

    // A link is served in its canonical form, without the trailing slash (L2-009).
    private static readonly string RegentServed = Regent.TrimEnd('/');
    private static readonly string ParkServed = Park.TrimEnd('/');

    // The fixture's clock reads 2026-11-27 15:00 UTC. The zone's own DTSTART lines are in the
    // past and are not events; the alarm inside the first event has a DTSTART of its own too.
    private static string Export(string stamp) => string.Join("\r\n",
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Little Trinity - ECPv6.18.4//NONSGML v1.0//EN",
        "BEGIN:VTIMEZONE",
        "TZID:America/Toronto",
        "BEGIN:STANDARD",
        "TZOFFSETFROM:-0400",
        "TZOFFSETTO:-0500",
        "DTSTART:20261101T060000",
        "END:STANDARD",
        "END:VTIMEZONE",
        "BEGIN:VEVENT",
        "DTSTART;TZID=America/Toronto:20261205T083000",
        "DTEND;TZID=America/Toronto:20261205T100000",
        $"DTSTAMP:{stamp}",
        "CREATED:20261030T171903Z",
        "UID:10000070-1795879800@littletrinity.example",
        "SUMMARY:Running club for the church family",
        "DESCRIPTION:Toronto\\, ON – all welcome.\\nBring a friend.",
        $"URL:{Regent}",
        "LOCATION:Church in Regent Park\\, 270 Gerrard Street East\\, Toronto\\, Ontar",
        " io",
        "BEGIN:VALARM",
        "ACTION:DISPLAY",
        "DTSTART:20261201T090000Z",
        "END:VALARM",
        "END:VEVENT",
        "BEGIN:VEVENT",
        "DTSTART:20261212T150000Z",
        "DTEND:20261212T170000Z",
        $"DTSTAMP:{stamp}",
        "UID:10000071@littletrinity.example",
        "SUMMARY:Church fitness morning in High Park",
        "DESCRIPTION:Toronto\\, ON",
        $"URL:{Park}",
        "LOCATION:High Park",
        "END:VEVENT",
        "BEGIN:VEVENT",
        "DTSTART;TZID=America/Toronto:20261101T090000",
        "DTEND;TZID=America/Toronto:20261101T110000",
        $"DTSTAMP:{stamp}",
        "UID:10000069@littletrinity.example",
        "SUMMARY:Fall faith run",
        "DESCRIPTION:Toronto\\, ON",
        $"URL:{Past}",
        "LOCATION:Riverdale Park",
        "END:VEVENT",
        "END:VCALENDAR",
        string.Empty);

    [Fact]
    public async Task Given_a_calendar_with_two_upcoming_events_and_one_past_When_it_is_collected_twice_Then_the_two_are_served_with_their_articles_and_the_rerun_changes_nothing()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        factory.Sources.Answer(Calendar, SourceFetchResult.Fetched(Export("20261127T150000Z"), "text/calendar"));
        using (var staff = await StaffClient.OpenAsync(factory))
        {
            using var created = await staff.PostAsJsonAsync(new Uri("/admin/v1/sources", UriKind.Relative),
                new { kind = "ical", address = Calendar, organization_name = "Little Trinity Anglican Church", region = "toronto" },
                TestContext.Current.CancellationToken);
            Assert.Equal(HttpStatusCode.Created, created.StatusCode);
        }

        var first = await RunAsync(factory);
        // The export is stamped anew each time it is made; that alone is no change.
        factory.Time.Advance(TimeSpan.FromHours(6));
        factory.Sources.Answer(Calendar, SourceFetchResult.Fetched(Export("20261127T210000Z"), "text/calendar"));
        var second = await RunAsync(factory);

        using (var staff = await StaffClient.OpenAsync(factory))
        {
            var added = await ReadRunAsync(staff, first);
            Assert.Equal((2, 0), (added.GetProperty("added").GetInt32(), added.GetProperty("rejected").GetInt32()));
            var again = await ReadRunAsync(staff, second);
            Assert.Equal((0, 0, 2), (again.GetProperty("added").GetInt32(), again.GetProperty("updated").GetInt32(), again.GetProperty("unchanged").GetInt32()));
        }

        using var product = Client(factory, await KeyAsync(factory, "events:read", "articles:read"));
        var events = (await product.GetFromJsonAsync<JsonElement>(new Uri("/v1/events", UriKind.Relative), TestContext.Current.CancellationToken))
            .GetProperty("data").EnumerateArray().ToList();
        Assert.Equal(
            [
                ("Running club for the church family", "2026-12-05T13:30:00Z", "2026-12-05T15:00:00Z", "America/Toronto", "Church in Regent Park, 270 Gerrard Street East, Toronto, Ontario", RegentServed),
                ("Church fitness morning in High Park", "2026-12-12T15:00:00Z", "2026-12-12T17:00:00Z", "America/Toronto", "High Park", ParkServed),
            ],
            events.Select(item => (
                item.GetProperty("title").GetString(),
                item.GetProperty("starts_at").GetDateTimeOffset().UtcDateTime.ToString("yyyy-MM-ddTHH:mm:ssZ", System.Globalization.CultureInfo.InvariantCulture),
                item.GetProperty("ends_at").GetDateTimeOffset().UtcDateTime.ToString("yyyy-MM-ddTHH:mm:ssZ", System.Globalization.CultureInfo.InvariantCulture),
                item.GetProperty("time_zone").GetString(),
                item.GetProperty("place_name").GetString(),
                item.GetProperty("url").GetString())));

        var articles = (await product.GetFromJsonAsync<JsonElement>(new Uri("/v1/articles", UriKind.Relative), TestContext.Current.CancellationToken))
            .GetProperty("data").EnumerateArray().ToList();
        Assert.Equal([ParkServed, RegentServed], articles.Select(article => article.GetProperty("url").GetString()).Order(StringComparer.Ordinal));
        foreach (var item in events)
        {
            var id = item.GetProperty("article_id").GetString();
            Assert.Single(articles, article => article.GetProperty("id").GetString() == id);
            var article = await product.GetFromJsonAsync<JsonElement>(new Uri($"/v1/articles/{id}", UriKind.Relative), TestContext.Current.CancellationToken);
            Assert.Equal(item.GetProperty("id").GetString(), article.GetProperty("event_id").GetString());
        }

        // Its published time is the event's CREATED, never the export's DTSTAMP.
        var regent = Assert.Single(articles, article => article.GetProperty("url").GetString() == RegentServed);
        Assert.Equal(new DateTimeOffset(2026, 10, 30, 17, 19, 3, TimeSpan.Zero), regent.GetProperty("published_at").GetDateTimeOffset());
        Assert.Equal("Toronto, ON – all welcome. Bring a friend.", regent.GetProperty("summary").GetString());
    }

    // L2-099 AC5: ChurchSuite publishes no page per event, so each is linked to the calendar it
    // was published in and known by its UID; moving one updates it, and a rerun changes nothing.
    private const string ChurchSuite = "https://stmaryscheadle.example/ical/embed.ics";

    private static string Pageless(string keepFitStart) => string.Join("\r\n",
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//ChurchSuite//EN",
        "BEGIN:VEVENT",
        "UID:keep-fit-1@churchsuite.example",
        $"DTSTART:{keepFitStart}",
        "SUMMARY:Keep Fit\\, Keep Young at St Mary's",
        "DESCRIPTION:Faith and fitness for the church family.",
        "LOCATION:St Mary's Sports Hall",
        "END:VEVENT",
        "BEGIN:VEVENT",
        "UID:running-club-1@churchsuite.example",
        "DTSTART:20261206T100000Z",
        "SUMMARY:Church running club",
        "DESCRIPTION:Faith and fitness on Sunday.",
        "LOCATION:Bruntwood Park",
        "END:VEVENT",
        "END:VCALENDAR",
        string.Empty);

    [Fact]
    public async Task Given_a_calendar_whose_events_have_no_page_When_collected_Then_each_links_to_the_calendar_by_its_uid_and_a_moved_event_is_updated_not_added()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        factory.Sources.Answer(ChurchSuite, SourceFetchResult.Fetched(Pageless("20261205T100000Z"), "text/calendar"));
        await AddSourceAsync(factory, Keryx.Domain.Sources.SourceKind.Ical, ChurchSuite, "St Mary's and St Cuthbert's Cheadle", "global");

        var first = await RunAsync(factory);
        factory.Time.Advance(TimeSpan.FromHours(6));
        var second = await RunAsync(factory);
        factory.Time.Advance(TimeSpan.FromHours(6));
        factory.Sources.Answer(ChurchSuite, SourceFetchResult.Fetched(Pageless("20261205T110000Z"), "text/calendar"));
        var third = await RunAsync(factory);

        using (var staff = await StaffClient.OpenAsync(factory))
        {
            Assert.Equal((2, 0), Counts(await ReadRunAsync(staff, first), "added", "rejected"));
            Assert.Equal((0, 0), Counts(await ReadRunAsync(staff, second), "added", "updated"));
            Assert.Equal((0, 1), Counts(await ReadRunAsync(staff, third), "added", "updated"));
        }

        using var product = Client(factory, await KeyAsync(factory, "events:read"));
        var events = (await product.GetFromJsonAsync<JsonElement>(new Uri("/v1/events", UriKind.Relative), TestContext.Current.CancellationToken))
            .GetProperty("data").EnumerateArray().ToList();
        Assert.Equal(
            [
                ("Keep Fit, Keep Young at St Mary's", new DateTimeOffset(2026, 12, 5, 11, 0, 0, TimeSpan.Zero), "St Mary's Sports Hall", $"{ChurchSuite}#keep-fit-1%40churchsuite.example"),
                ("Church running club", new DateTimeOffset(2026, 12, 6, 10, 0, 0, TimeSpan.Zero), "Bruntwood Park", $"{ChurchSuite}#running-club-1%40churchsuite.example"),
            ],
            events.Select(item => (item.GetProperty("title").GetString(), item.GetProperty("starts_at").GetDateTimeOffset(), item.GetProperty("place_name").GetString(), item.GetProperty("url").GetString())));
    }

    private static (int, int) Counts(JsonElement run, string one, string two) => (run.GetProperty(one).GetInt32(), run.GetProperty(two).GetInt32());
}
