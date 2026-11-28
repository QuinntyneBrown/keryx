using Keryx.Domain.Sources;

namespace Keryx.Application.Sources;

/// <summary>Reads the items out of what a source returned. Infrastructure implements it per kind.</summary>
public interface IFeedParser
{
    /// <summary>The items, or null when the content is not what the kind expects; <paramref name="address"/> is where it was fetched.</summary>
    ParsedFeed? Parse(SourceKind kind, string content, Uri address);
}

/// <summary>An item as a source published it: plain text, and a link that is http or https.</summary>
/// <remarks>
/// <see cref="Key"/> tells apart items that share a link that is not their own: a calendar's
/// events with no page, linked to the calendar and keyed by their UID (L2-099 AC5).
/// </remarks>
public sealed record FeedItem(string Title, Uri Link, string Summary, DateTimeOffset? PublishedAt, ItemEvent? Event = null, string? Key = null);

/// <summary>
/// When and where an item's event happens, as text the source published (a calendar's event, or the
/// RSS event module): ISO 8601 times, with an offset only when the source gave the instant; bounded plain text.
/// </summary>
public sealed record ItemEvent(string Start, string End, string Place);

/// <summary>The items kept (at most 200, newest first) and how many were rejected.</summary>
public sealed record ParsedFeed(IReadOnlyList<FeedItem> Items, int Rejected);
