using Keryx.Application.Sources;
using Keryx.Domain.Catalogue;
using Keryx.Infrastructure.Sources;
using Microsoft.Extensions.Time.Testing;

namespace Keryx.Application.Tests.Sources;

// L2-099 AC2 to AC7: the tricky parts of reading an iCalendar calendar, one case at a time. The
// clock reads 2026-11-27 15:00 UTC, as the API fixture's does.
public sealed class CalendarParserTests
{
    private static readonly DateTimeOffset Now = new(2026, 11, 27, 15, 0, 0, TimeSpan.Zero);

    private readonly CalendarParser _parser = new(new FakeTimeProvider(Now));

    /// <summary>Where the calendar was published: the source's address.</summary>
    private static readonly Uri Address = new("https://stmaryscheadle.example/ical/embed.ics");

    private static string Calendar(params string[] lines) =>
        string.Join("\r\n", ["BEGIN:VCALENDAR", "VERSION:2.0", .. lines, "END:VCALENDAR", string.Empty]);

    private static string[] Event(params string[] properties) =>
        ["BEGIN:VEVENT", .. properties, "END:VEVENT"];

    private static string[] Upcoming(string url = "https://church.example/e/1", params string[] more) =>
        Event(["DTSTART:20261205T130000Z", $"URL:{url}", "SUMMARY:Run", .. more]);

    private FeedItem Single(string content)
    {
        var feed = _parser.Parse(content, Address);
        Assert.NotNull(feed);
        return Assert.Single(feed.Items);
    }

    /// <summary>The instant an item's start stands for, read as ingestion reads it, in the region's zone.</summary>
    private static DateTimeOffset StartIn(FeedItem item, string zone) => EventTime.From(item.Event!.Start, zone)!.StartsAtUtc;

    // AC3: a line continued by a space or a tab loses that one character and joins the one before.
    [Fact]
    public void Given_folded_lines_When_read_Then_they_are_unfolded()
    {
        var item = Single(Calendar(Event(
            "DTSTART:20261205T130000Z",
            "URL:https://church.example/e/",
            " folded",
            "SUMMARY:Sunrise run ",
            "\tat the park",
            "LOCATION:Trinity Bell",
            " woods")));

        Assert.Equal(("Sunrise run at the park", "https://church.example/e/folded", "Trinity Bellwoods"), (item.Title, item.Link.OriginalString, item.Event!.Place));
    }

    // AC3: a fold may split a UTF-8 character between its octets (RFC 5545 §3.1), as ChurchSuite's
    // export does with a no-break space (C2 A0); unfolding the octets first keeps the character.
    [Fact]
    public void Given_a_fold_inside_a_multi_byte_character_When_decoded_and_read_Then_the_character_is_whole()
    {
        byte[] bytes =
        [
            .. "BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nDTSTART:20261205T130000Z\r\nURL:https://church.example/e/1\r\nLOCATION:Sports"u8,
            0xC2, (byte)'\r', (byte)'\n', (byte)' ', 0xA0,
            .. "hall\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n"u8,
        ];

        var text = CalendarParser.Decode(bytes, bytes.Length, System.Text.Encoding.UTF8);
        var item = Single(text);

        Assert.Contains("Sports\u00A0hall", text, StringComparison.Ordinal);
        Assert.DoesNotContain("\uFFFD", text, StringComparison.Ordinal);
        Assert.Equal("Sports hall", item.Event!.Place);
    }

    [Fact]
    public void Given_escaped_text_When_read_Then_it_is_unescaped_and_bounded_as_plain_text()
    {
        var item = Single(Calendar(Upcoming(more:
        [
            @"DESCRIPTION:Bring water\, shoes\; and a friend.\nAll welcome.\NCost: none \\ free",
            @"LOCATION:Church in Regent Park\, 270 Gerrard Street East\, Toronto",
        ])));

        Assert.Equal("Bring water, shoes; and a friend. All welcome. Cost: none \\ free", item.Summary);
        Assert.Equal("Church in Regent Park, 270 Gerrard Street East, Toronto", item.Event!.Place);
    }

    [Fact]
    public void Given_markup_in_a_summary_When_read_Then_no_tag_is_kept()
    {
        var item = Single(Calendar(Event("DTSTART:20261205T130000Z", "URL:https://church.example/e/1", "SUMMARY:<b>Run</b><script>alert(1)</script> club")));

        Assert.DoesNotContain("<", item.Title, StringComparison.Ordinal);
        Assert.StartsWith("Run", item.Title, StringComparison.Ordinal);
    }

    [Fact]
    public void Given_a_parameter_quoting_a_colon_When_read_Then_the_value_starts_after_the_parameters()
    {
        var item = Single(Calendar(Upcoming(more: "LOCATION;ALTREP=\"https://maps.example/a:b\";LANGUAGE=en:Church hall")));

        Assert.Equal("Church hall", item.Event!.Place);
    }

    // AC2: a named zone and UTC are instants; a floating time, an unknown zone and a date take
    // the region's zone, which ingestion supplies.
    [Theory]
    [InlineData("DTSTART;TZID=America/Toronto:20261205T083000", "America/Toronto", "2026-12-05T13:30:00Z")]
    [InlineData("DTSTART;TZID=\"America/Toronto\":20270705T083000", "America/Toronto", "2027-07-05T12:30:00Z")]
    // The zone a calendar names wins over the region's.
    [InlineData("DTSTART;TZID=Europe/London:20261205T083000", "America/Toronto", "2026-12-05T08:30:00Z")]
    // The first of the two 1:30s of the autumn change, as EventTime reads a local time.
    [InlineData("DTSTART;TZID=America/Toronto:20271107T013000", "America/Toronto", "2027-11-07T05:30:00Z")]
    [InlineData("DTSTART:20261205T133000Z", "Europe/Paris", "2026-12-05T13:30:00Z")]
    [InlineData("DTSTART:20261205T083000", "Europe/Paris", "2026-12-05T07:30:00Z")]
    [InlineData("DTSTART;TZID=/mozilla.org/20050126_1/Not_A_Zone:20261205T083000", "America/Toronto", "2026-12-05T13:30:00Z")]
    [InlineData("DTSTART;VALUE=DATE:20261206", "America/Toronto", "2026-12-06T05:00:00Z")]
    [InlineData("DTSTART:20261206", "America/Toronto", "2026-12-06T05:00:00Z")]
    public void Given_a_start_When_read_Then_it_is_that_instant_or_a_local_time_in_the_region(string start, string regionZone, string expected)
    {
        var item = Single(Calendar(Event(start, "URL:https://church.example/e/1", "SUMMARY:Run", "LOCATION:Hall")));

        Assert.Equal(DateTimeOffset.Parse(expected, System.Globalization.CultureInfo.InvariantCulture), StartIn(item, regionZone));
    }

    [Fact]
    public void Given_an_all_day_event_When_read_Then_it_ends_at_the_next_local_midnight()
    {
        var item = Single(Calendar(Event("DTSTART;VALUE=DATE:20261206", "DTEND;VALUE=DATE:20261207", "URL:https://church.example/e/1", "SUMMARY:Christmas fair")));

        Assert.Equal(new DateTimeOffset(2026, 12, 7, 5, 0, 0, TimeSpan.Zero), EventTime.From(item.Event!.End, "America/Toronto")!.StartsAtUtc);
    }

    // AC4: only a VEVENT directly in the calendar is an item.
    [Fact]
    public void Given_time_zones_alarms_and_to_dos_When_read_Then_none_is_an_item_and_an_alarm_does_not_change_its_event()
    {
        var feed = _parser.Parse(Calendar(
        [
            "BEGIN:VTIMEZONE", "TZID:America/Toronto",
            "BEGIN:DAYLIGHT", "DTSTART:20270314T070000", "TZOFFSETTO:-0400", "END:DAYLIGHT",
            "BEGIN:STANDARD", "DTSTART:20271107T060000", "TZOFFSETTO:-0500", "END:STANDARD",
            "END:VTIMEZONE",
            "BEGIN:VTODO", "DTSTART:20261205T130000Z", "URL:https://church.example/todo", "SUMMARY:Todo", "END:VTODO",
            .. Event(
                "BEGIN:VALARM", "DTSTART:20261201T090000Z", "URL:https://alarm.example/", "SUMMARY:Alarm", "END:VALARM",
                "DTSTART:20261205T130000Z", "URL:https://church.example/e/1", "SUMMARY:Run"),
        ]), Address);

        Assert.NotNull(feed);
        var item = Assert.Single(feed.Items);
        Assert.Equal(("Run", "https://church.example/e/1"), (item.Title, item.Link.OriginalString));
        Assert.Equal(new DateTimeOffset(2026, 12, 5, 13, 0, 0, TimeSpan.Zero), StartIn(item, "America/Toronto"));
    }

    // AC5: an event that has ended is skipped; a local time or a date has ended only once it has
    // ended in every zone, at UTC-12.
    [Theory]
    [InlineData("DTSTART:20261127T140000Z", "DTEND:20261127T150000Z", false)]
    [InlineData("DTSTART:20261127T140000Z", "DTEND:20261127T150001Z", true)]
    [InlineData("DTSTART:20261127T145959Z", "", false)]
    [InlineData("DTSTART:20261127T150001Z", "", true)]
    [InlineData("DTSTART;TZID=America/Toronto:20261127T080000", "DTEND;TZID=America/Toronto:20261127T100000", false)]
    [InlineData("DTSTART;TZID=America/Toronto:20261127T080000", "DTEND;TZID=America/Toronto:20261127T100100", true)]
    [InlineData("DTSTART:20261127T010000", "DTEND:20261127T030000", false)]
    [InlineData("DTSTART:20261127T010000", "DTEND:20261127T030100", true)]
    [InlineData("DTSTART;VALUE=DATE:20261126", "DTEND;VALUE=DATE:20261127", false)]
    [InlineData("DTSTART;VALUE=DATE:20261127", "", true)]
    public void Given_an_event_ending_around_now_When_read_Then_it_is_kept_only_if_it_has_not_ended(string start, string end, bool kept)
    {
        var feed = _parser.Parse(Calendar(Event([start, .. end.Length > 0 ? [end] : Array.Empty<string>(), "URL:https://church.example/e/1", "SUMMARY:Run"])), Address);

        Assert.NotNull(feed);
        Assert.Equal((kept ? 1 : 0, 0), (feed.Items.Count, feed.Rejected));
    }

    [Fact]
    public void Given_cancelled_and_startless_events_and_events_without_a_web_link_When_read_Then_the_first_are_skipped_and_the_others_rejected()
    {
        var feed = _parser.Parse(Calendar(
        [
            .. Upcoming("https://church.example/e/cancelled", "STATUS:CANCELLED"),
            .. Event("URL:https://church.example/e/startless", "SUMMARY:No start"),
            .. Event("DTSTART:not-a-time", "URL:https://church.example/e/unreadable", "SUMMARY:Bad start"),
            .. Event("DTSTART:20261205T130000Z", "SUMMARY:No link"),
            .. Upcoming("javascript:alert(1)"),
            .. Upcoming("mailto:office@church.example"),
            .. Upcoming("https://church.example/e/kept", "STATUS:CONFIRMED"),
        ]), Address);

        Assert.NotNull(feed);
        Assert.Equal("https://church.example/e/kept", Assert.Single(feed.Items).Link.OriginalString);
        Assert.Equal(3, feed.Rejected);
    }

    // AC5: an event with no page of its own is linked to the calendar it was published in, and
    // known by its UID; with neither a URL nor a UID it has no identity and is rejected.
    [Fact]
    public void Given_events_with_no_url_When_read_Then_each_with_a_uid_links_to_the_calendar_and_the_rest_are_rejected()
    {
        var feed = _parser.Parse(Calendar(
        [
            .. Event("DTSTART:20261205T130000Z", "UID:keep-fit-2026-12-05@churchsuite.example", "SUMMARY:Keep Fit, Keep Young"),
            .. Event("DTSTART:20261205T130000Z", "SUMMARY:No link and no UID"),
            .. Event("DTSTART:20261205T130000Z", $"UID:{new string('u', CalendarParser.MaxUidLength + 1)}", "SUMMARY:UID too long"),
            .. Event("DTSTART:20261206T130000Z", "UID:own-page", "URL:https://church.example/e/own", "SUMMARY:Has its own page"),
        ]), Address);

        Assert.NotNull(feed);
        Assert.Equal(
            [("Keep Fit, Keep Young", Address.OriginalString, "keep-fit-2026-12-05@churchsuite.example"), ("Has its own page", "https://church.example/e/own", null)],
            feed.Items.Select(item => (item.Title, item.Link.OriginalString, item.Key)));
        Assert.Equal(2, feed.Rejected);
    }

    // AC6: content that is not a well-formed calendar is not parsed.
    [Theory]
    [InlineData("")]
    [InlineData("<rss version=\"2.0\"><channel></channel></rss>")]
    [InlineData("VERSION:2.0\r\nBEGIN:VCALENDAR\r\nEND:VCALENDAR")]
    [InlineData("BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nEND:VCALENDAR")]
    [InlineData("BEGIN:VCALENDAR\r\nEND:VEVENT\r\nEND:VCALENDAR")]
    [InlineData("BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nEND:VEVENT")]
    [InlineData("BEGIN:VCALENDAR\r\nEND:VCALENDAR\r\nEND:VCALENDAR")]
    public void Given_malformed_content_When_read_Then_it_is_not_a_calendar(string content) =>
        Assert.Null(_parser.Parse(content, Address));

    [Theory]
    [InlineData(8, true)]
    [InlineData(9, false)]
    public void Given_nested_components_When_read_Then_more_than_8_deep_is_not_a_calendar(int depth, bool parsed)
    {
        var nested = Enumerable.Range(1, depth - 1).Select(level => $"BEGIN:X-LEVEL{level}")
            .Concat(Enumerable.Range(1, depth - 1).Reverse().Select(level => $"END:X-LEVEL{level}"));

        Assert.Equal(parsed, _parser.Parse(Calendar([.. nested]), Address) is not null);
    }

    [Fact]
    public void Given_a_byte_order_mark_and_bare_line_feeds_When_read_Then_it_is_a_calendar()
    {
        var feed = _parser.Parse("﻿" + Calendar(Upcoming()).Replace("\r\n", "\n", StringComparison.Ordinal), Address);

        Assert.NotNull(feed);
        Assert.Single(feed.Items);
    }

    [Fact]
    public void Given_more_than_200_upcoming_events_When_read_Then_the_200_that_start_soonest_are_kept()
    {
        // Written latest first, so the order kept is the parser's own.
        var events = Enumerable.Range(0, 205).Reverse()
            .SelectMany(day => Event($"DTSTART:{Now.AddDays(day + 1):yyyyMMdd}T130000Z", $"URL:https://church.example/e/{day}", $"SUMMARY:Day {day}"));

        var feed = _parser.Parse(Calendar([.. events]), Address);

        Assert.NotNull(feed);
        Assert.Equal(Enumerable.Range(0, 200).Select(day => $"https://church.example/e/{day}"), feed.Items.Select(item => item.Link.OriginalString));
    }

    // AC7: CREATED is the published time; the export's DTSTAMP and LAST-MODIFIED are not read.
    [Fact]
    public void Given_created_and_stamp_times_When_read_Then_the_published_time_is_created()
    {
        var created = Single(Calendar(Upcoming(more: ["DTSTAMP:20261127T150000Z", "LAST-MODIFIED:20261120T100000Z", "CREATED:20261030T171903Z"])));
        var stamped = Single(Calendar(Upcoming(more: ["DTSTAMP:20261127T150000Z", "LAST-MODIFIED:20261120T100000Z"])));

        Assert.Equal(new DateTimeOffset(2026, 10, 30, 17, 19, 3, TimeSpan.Zero), created.PublishedAt);
        Assert.Null(stamped.PublishedAt);
    }

    [Fact]
    public void Given_an_event_with_no_location_When_read_Then_its_place_is_empty()
    {
        var item = Single(Calendar(Upcoming()));

        Assert.Equal(string.Empty, item.Event!.Place);
    }
}
