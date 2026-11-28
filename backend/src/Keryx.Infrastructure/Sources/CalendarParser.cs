using System.Globalization;
using System.Text;
using Keryx.Application.Sources;

namespace Keryx.Infrastructure.Sources;

/// <summary>
/// Reads an iCalendar calendar (RFC 5545) as a source's items (L2-099): the bounded subset Keryx
/// needs, from untrusted content (L2-023). Lines are unfolded and text unescaped; only a
/// <c>VEVENT</c> directly inside a <c>VCALENDAR</c> is an item, so a time zone's or an alarm's
/// <c>DTSTART</c> is never an event. A zone named by <c>TZID</c> is read from the platform's IANA
/// zones, never from the calendar's <c>VTIMEZONE</c>; an unknown zone, a floating time and a date
/// are written without an offset, so ingestion reads them in the region's zone (L2-016 AC2). An
/// event that has ended, is cancelled or has no start is skipped; one without a web link is
/// rejected. Recurrence rules are not expanded (ADR 0015).
/// </summary>
public sealed class CalendarParser(TimeProvider time)
{
    /// <summary>How deep components may nest, the calendar itself included.</summary>
    public const int MaxDepth = 8;

    /// <summary>The longest <c>UID</c> kept as an event's key; a longer one is rejected.</summary>
    public const int MaxUidLength = 255;

    /// <summary>The furthest behind UTC any zone is: a local time has passed everywhere this long after it has passed at UTC.</summary>
    private static readonly TimeSpan LatestZone = TimeSpan.FromHours(12);

    private static readonly string[] DateTimeFormats = ["yyyyMMdd'T'HHmmss"];

    /// <summary>
    /// A calendar's octets as text: folds (CRLF or LF, then one space or tab) are removed before
    /// decoding, because RFC 5545 §3.1 folds at octets and a fold may split a UTF-8 character.
    /// The buffer's first <paramref name="length"/> octets are unfolded in place.
    /// </summary>
    public static string Decode(byte[] octets, int length, Encoding encoding)
    {
        ArgumentNullException.ThrowIfNull(octets);
        ArgumentNullException.ThrowIfNull(encoding);
        var kept = 0;
        for (var index = 0; index < length; index++)
        {
            var fold = octets[index] == '\r' && index + 2 < length && octets[index + 1] == '\n' && octets[index + 2] is (byte)' ' or (byte)'\t' ? 3
                : octets[index] == '\n' && index + 1 < length && octets[index + 1] is (byte)' ' or (byte)'\t' ? 2
                : 0;
            if (fold > 0)
            {
                index += fold - 1;
                continue;
            }

            octets[kept++] = octets[index];
        }

        return encoding.GetString(octets, 0, kept);
    }

    /// <summary>
    /// The calendar's items. An event with no <c>URL</c> of its own is linked to
    /// <paramref name="calendar"/>, where it was published, and keyed by its <c>UID</c> (L2-099 AC5).
    /// </summary>
    public ParsedFeed? Parse(string content, Uri calendar)
    {
        ArgumentNullException.ThrowIfNull(content);
        ArgumentNullException.ThrowIfNull(calendar);
        var now = time.GetUtcNow();
        var open = new Stack<string>();
        var seenCalendar = false;
        Dictionary<string, (string Parameters, string Value)>? properties = null;
        var items = new List<(FeedItem Item, DateTime Order)>();
        var rejected = 0;
        foreach (var line in Unfold(content.TrimStart('﻿')))
        {
            if (line.Length == 0)
            {
                continue;
            }

            var (name, parameters, value) = Split(line);
            if (open.Count == 0 && !(name == "BEGIN" && value.Equals("VCALENDAR", StringComparison.OrdinalIgnoreCase)))
            {
                // Content before the calendar, or after it closed: not a calendar.
                return null;
            }

            if (name == "BEGIN")
            {
                var component = value.ToUpperInvariant();
                if (open.Count == MaxDepth)
                {
                    return null;
                }

                open.Push(component);
                seenCalendar = true;
                if (component == "VEVENT" && open.Count == 2)
                {
                    properties = new Dictionary<string, (string, string)>(StringComparer.Ordinal);
                }

                continue;
            }

            if (name == "END")
            {
                if (open.Count == 0 || !open.Peek().Equals(value, StringComparison.OrdinalIgnoreCase))
                {
                    return null;
                }

                open.Pop();
                if (properties is not null && open.Count == 1)
                {
                    switch (ItemOf(properties, now, calendar))
                    {
                        case (Outcome.Item, var item, var order):
                            items.Add((item!, order));
                            break;
                        case (Outcome.Rejected, _, _):
                            rejected++;
                            break;
                    }

                    properties = null;
                }

                continue;
            }

            // A property of the event itself: an alarm's properties sit one level deeper.
            if (properties is not null && open.Count == 2)
            {
                properties.TryAdd(name, (parameters, value));
            }
        }

        if (!seenCalendar || open.Count > 0)
        {
            return null;
        }

        // The events that start soonest; an equal start keeps the calendar's order.
        var kept = items
            .Select((entry, index) => (entry, index))
            .OrderBy(pair => pair.entry.Order)
            .ThenBy(pair => pair.index)
            .Take(FeedParser.MaxItems)
            .Select(pair => pair.entry.Item)
            .ToList();
        return new ParsedFeed(kept, rejected);
    }

    private enum Outcome
    {
        Skipped,
        Rejected,
        Item,
    }

    private static (Outcome, FeedItem?, DateTime) ItemOf(Dictionary<string, (string Parameters, string Value)> properties, DateTimeOffset now, Uri calendar)
    {
        if (!properties.TryGetValue("DTSTART", out var startProperty) || TimeOf(startProperty) is not { } start)
        {
            return (Outcome.Skipped, null, default);
        }

        var end = properties.TryGetValue("DTEND", out var endProperty) ? TimeOf(endProperty) : null;
        // A date with no end lasts the day; anything else with no end ends as it starts.
        var lasts = end ?? (start.AllDay ? start with { Value = start.Value.AddDays(1) } : start);
        if (lasts.LatestInstant() <= now ||
            (properties.TryGetValue("STATUS", out var status) && status.Value.Trim().Equals("CANCELLED", StringComparison.OrdinalIgnoreCase)))
        {
            return (Outcome.Skipped, null, default);
        }

        Uri? uri;
        string? key = null;
        if (properties.TryGetValue("URL", out var url))
        {
            // A link of its own must be a web page; any other scheme is refused, not replaced.
            if (!Uri.TryCreate(url.Value.Trim(), UriKind.Absolute, out uri) || (uri.Scheme != Uri.UriSchemeHttp && uri.Scheme != Uri.UriSchemeHttps))
            {
                return (Outcome.Rejected, null, default);
            }
        }
        else if (properties.TryGetValue("UID", out var uid) && uid.Value.Trim() is { Length: > 0 and <= MaxUidLength } id)
        {
            // No page of its own: the calendar it was published in, and its UID to tell it apart.
            uri = calendar;
            key = id;
        }
        else
        {
            return (Outcome.Rejected, null, default);
        }

        var item = new FeedItem(
            TextSanitizer.PlainText(Text(properties, "SUMMARY"), FeedParser.MaxTitleLength),
            uri,
            TextSanitizer.PlainText(Text(properties, "DESCRIPTION"), FeedParser.MaxSummaryLength),
            properties.TryGetValue("CREATED", out var created) && TimeOf(created) is { Utc: true } at ? new DateTimeOffset(at.Value, TimeSpan.Zero) : null,
            new ItemEvent(start.Text(), end?.Text() ?? string.Empty, TextSanitizer.PlainText(Text(properties, "LOCATION"), FeedParser.MaxPlaceLength)),
            key);
        return (Outcome.Item, item, start.SortKey());
    }

    private static string? Text(Dictionary<string, (string Parameters, string Value)> properties, string name) =>
        properties.TryGetValue(name, out var property) ? Unescape(property.Value) : null;

    /// <summary>Content lines, each with its folded continuations joined to it (RFC 5545 §3.1).</summary>
    private static IEnumerable<string> Unfold(string content)
    {
        var current = new StringBuilder();
        var any = false;
        foreach (var raw in content.Split('\n'))
        {
            var physical = raw.EndsWith('\r') ? raw[..^1] : raw;
            if (any && physical.Length > 0 && (physical[0] == ' ' || physical[0] == '\t'))
            {
                current.Append(physical, 1, physical.Length - 1);
                continue;
            }

            if (any)
            {
                yield return current.ToString();
            }

            current.Clear().Append(physical);
            any = true;
        }

        if (any)
        {
            yield return current.ToString();
        }
    }

    /// <summary>A content line's name (upper case), its parameters and its value, split at the first colon outside quotes.</summary>
    private static (string Name, string Parameters, string Value) Split(string line)
    {
        var quoted = false;
        var nameEnd = -1;
        for (var index = 0; index < line.Length; index++)
        {
            switch (line[index])
            {
                case '"':
                    quoted = !quoted;
                    break;
                case ';' when !quoted && nameEnd < 0:
                    nameEnd = index;
                    break;
                case ':' when !quoted:
                    var end = nameEnd < 0 ? index : nameEnd;
                    return (line[..end].Trim().ToUpperInvariant(), line[end..index], line[(index + 1)..]);
            }
        }

        return (line.Trim().ToUpperInvariant(), string.Empty, string.Empty);
    }

    /// <summary>A parameter's value, quotes removed, or null when the line does not carry it.</summary>
    private static string? Parameter(string parameters, string name)
    {
        foreach (var part in parameters.Split(';', StringSplitOptions.RemoveEmptyEntries))
        {
            var equals = part.IndexOf('=', StringComparison.Ordinal);
            if (equals > 0 && part[..equals].Trim().Equals(name, StringComparison.OrdinalIgnoreCase))
            {
                return part[(equals + 1)..].Trim().Trim('"');
            }
        }

        return null;
    }

    /// <summary>A <c>TEXT</c> value as written: <c>\\</c>, <c>\,</c>, <c>\;</c>, and <c>\n</c> or <c>\N</c> as a line break.</summary>
    private static string Unescape(string text)
    {
        var plain = new StringBuilder(text.Length);
        for (var index = 0; index < text.Length; index++)
        {
            if (text[index] == '\\' && index + 1 < text.Length)
            {
                var next = text[++index];
                plain.Append(next is 'n' or 'N' ? '\n' : next);
                continue;
            }

            plain.Append(text[index]);
        }

        return plain.ToString();
    }

    /// <summary>A <c>DATE</c> or <c>DATE-TIME</c> value: UTC, in a known zone, or floating.</summary>
    private static CalendarTime? TimeOf((string Parameters, string Value) property)
    {
        var value = property.Value.Trim();
        if (value.Length == 8 && DateTime.TryParseExact(value, "yyyyMMdd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var date))
        {
            return new CalendarTime(date, null, false, AllDay: true);
        }

        var utc = value.EndsWith('Z') || value.EndsWith('z');
        if (!DateTime.TryParseExact(utc ? value[..^1] : value, DateTimeFormats, CultureInfo.InvariantCulture, DateTimeStyles.None, out var local))
        {
            return null;
        }

        if (utc)
        {
            return new CalendarTime(local, null, true, AllDay: false);
        }

        var zone = Parameter(property.Parameters, "TZID") is { Length: > 0 } id && TimeZoneInfo.TryFindSystemTimeZoneById(id, out var found) ? found : null;
        return new CalendarTime(local, zone, false, AllDay: false);
    }

    /// <summary>
    /// A calendar time: <paramref name="Value"/> is UTC when <paramref name="Utc"/>, the wall-clock
    /// time in <paramref name="Zone"/> when one is known, and floating otherwise.
    /// </summary>
    private sealed record CalendarTime(DateTime Value, TimeZoneInfo? Zone, bool Utc, bool AllDay)
    {
        /// <summary>ISO 8601 that ingestion's <c>EventTime</c> reads: with an offset only when the instant is known.</summary>
        public string Text() =>
            AllDay ? Value.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture)
            : Utc ? Value.ToString("yyyy-MM-dd'T'HH:mm:ss'Z'", CultureInfo.InvariantCulture)
            : Zone is not null ? new DateTimeOffset(DateTime.SpecifyKind(Value, DateTimeKind.Unspecified), Offset(Zone)).ToString("yyyy-MM-dd'T'HH:mm:sszzz", CultureInfo.InvariantCulture)
            : Value.ToString("yyyy-MM-dd'T'HH:mm:ss", CultureInfo.InvariantCulture);

        /// <summary>The last instant this time could stand for: itself when known, else as read in the zone furthest behind UTC.</summary>
        public DateTimeOffset LatestInstant() =>
            Utc ? new DateTimeOffset(Value, TimeSpan.Zero)
            : Zone is not null ? new DateTimeOffset(DateTime.SpecifyKind(Value, DateTimeKind.Unspecified), Offset(Zone))
            : new DateTimeOffset(Value + LatestZone, TimeSpan.Zero);

        /// <summary>The order events are kept in: the instant when known, else the wall-clock time as if at UTC.</summary>
        public DateTime SortKey() =>
            Utc || Zone is null ? Value : new DateTimeOffset(DateTime.SpecifyKind(Value, DateTimeKind.Unspecified), Offset(Zone)).UtcDateTime;

        // As EventTime reads a local time: the autumn overlap's first occurrence, the spring gap's standard offset.
        private TimeSpan Offset(TimeZoneInfo zone)
        {
            var local = DateTime.SpecifyKind(Value, DateTimeKind.Unspecified);
            return zone.IsAmbiguousTime(local) ? zone.GetAmbiguousTimeOffsets(local).Max() : zone.GetUtcOffset(local);
        }
    }
}
