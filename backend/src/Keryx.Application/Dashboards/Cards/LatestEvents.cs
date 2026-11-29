using Keryx.Application.Abstractions;
using Keryx.Application.Consumer;
using Keryx.Domain.Catalogue;
using Keryx.Domain.Dashboards;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Application.Dashboards.Cards;

/// <summary>
/// The event a latest-event card shows (L2-102 AC2, AC3): its facts, the names of its region,
/// category and organization, and where and when it was first seen. Source text is data, shown as
/// text and linked only as http(s) by the client (L2-102 AC7).
/// </summary>
public sealed record CardEventDto(
    string Id,
    string Title,
    DateTimeOffset StartsAt,
    DateTimeOffset? EndsAt,
    string TimeZone,
    string Place,
    string Region,
    string? Category,
    string? Organization,
    string SourceName,
    string SourceUrl,
    DateTimeOffset FirstSeenAt);

/// <summary>
/// Finds a latest-event card's event from its settings. <c>next_to_start</c>: the earliest start
/// whose end, or start when it has none, is not past; <c>newest_collected</c>: the latest first
/// seen. <c>published</c> keeps the events served (<see cref="ServedRecordFilters"/>); <c>any</c>
/// keeps every titled event. A region or category other than <c>any</c> matches its slug exactly.
/// </summary>
public static class LatestEvents
{
    /// <summary>
    /// The events a card's region, category and status settings keep: <c>published</c> the events
    /// served (<see cref="ServedRecordFilters"/>), <c>any</c> every titled event; a region or
    /// category other than <c>any</c> matches its slug exactly. The events-list card reads the same.
    /// </summary>
    public static IQueryable<EventRecord> Matching(IAppDbContext db, CardSettings settings)
    {
        ArgumentNullException.ThrowIfNull(db);
        ArgumentNullException.ThrowIfNull(settings);
        var events = settings["status"] == "any"
            ? db.Events.Where(item => item.Title != null)
            : ServedRecordFilters.ServedEvents(db.Events);
        // An event is served by the link it was first seen at, so only an http(s) one is kept (L2-112 AC3).
        events = events.Where(item =>
            item.Provenance.OrderBy(entry => entry.FirstSeenAt).Select(entry => entry.Url).First().StartsWith(WebLinks.Http)
            || item.Provenance.OrderBy(entry => entry.FirstSeenAt).Select(entry => entry.Url).First().StartsWith(WebLinks.Https));
        if (settings["region"] is { } region && region != "any")
        {
            events = events.Where(item => item.RegionSlug == region);
        }

        if (settings["category"] is { } category && category != "any")
        {
            events = events.Where(item => item.LinkedArticle != null && item.LinkedArticle.Category == category);
        }

        return events;
    }

    public static async Task<CardEventDto?> FindAsync(IAppDbContext db, CardSettings settings, DateTimeOffset now, CancellationToken cancellationToken)
    {
        var events = Matching(db, settings);
        events = settings["order"] == "newest_collected"
            ? events.OrderByDescending(item => item.Provenance.Min(entry => entry.FirstSeenAt)).ThenByDescending(item => item.Id)
            : events.Where(item => (item.EndsAtUtc ?? item.StartsAtUtc) >= now).OrderBy(item => item.StartsAtUtc).ThenBy(item => item.Id);
        var found = await events.AsNoTracking()
            .Select(item => new
            {
                item.PublicId,
                item.Title,
                item.StartsAtUtc,
                item.EndsAtUtc,
                item.TimeZone,
                item.PlaceName,
                item.RegionSlug,
                Category = item.LinkedArticle == null ? null : item.LinkedArticle.Category,
                Organization = item.Organization == null ? null : item.Organization.Name,
                First = item.Provenance.OrderBy(entry => entry.FirstSeenAt).Select(entry => new { entry.SourceName, entry.Url, entry.FirstSeenAt }).First(),
            })
            .FirstOrDefaultAsync(cancellationToken).ConfigureAwait(false);
        if (found is null)
        {
            return null;
        }

        var regionName = await db.Regions.AsNoTracking().Where(row => row.Slug == found.RegionSlug).Select(row => row.Name)
            .SingleOrDefaultAsync(cancellationToken).ConfigureAwait(false);
        var categoryName = found.Category is null ? null : await db.Categories.AsNoTracking().Where(row => row.Slug == found.Category)
            .Select(row => row.Name).SingleOrDefaultAsync(cancellationToken).ConfigureAwait(false);
        return new CardEventDto(found.PublicId, found.Title!, found.StartsAtUtc, found.EndsAtUtc, found.TimeZone, found.PlaceName,
            regionName ?? found.RegionSlug, categoryName, found.Organization, found.First.SourceName, found.First.Url, found.First.FirstSeenAt);
    }
}

/// <summary>A latest-event card: the one event its settings find, or none (L2-102 AC2, AC3).</summary>
internal sealed class LatestEventReader(IAppDbContext db) : ICardDataReader
{
    public CardType Type => CardType.LatestEvent;

    public async Task<CardDataDto> ReadAsync(DashboardCard card, DateTimeOffset now, CancellationToken cancellationToken)
    {
        var found = await LatestEvents.FindAsync(db, card.Settings, now, cancellationToken).ConfigureAwait(false);
        return new LatestEventCardDataDto(card.PublicId, found is null ? "empty" : "ready", now, found);
    }
}
