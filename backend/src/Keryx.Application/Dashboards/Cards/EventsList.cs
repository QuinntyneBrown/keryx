using Keryx.Application.Abstractions;
using Keryx.Domain.Dashboards;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Application.Dashboards.Cards;

/// <summary>
/// One upcoming event as an events-list card shows it (L2-102 AC2): its title, start in its own
/// zone, place and the link to where it was found. Source text is data, shown as text and linked
/// only as http(s) by the client (L2-102 AC7).
/// </summary>
public sealed record CardListEventDto(string Id, string Title, DateTimeOffset StartsAt, string TimeZone, string Place, string SourceUrl);

/// <summary>An events-list card's events, soonest first, and the name of the one region it is narrowed to.</summary>
public sealed record EventsListFound(IReadOnlyList<CardListEventDto> Events, string? Region);

/// <summary>
/// Finds an events-list card's events from its settings: those its region, category and status
/// keep (as the latest-event card reads them) starting from now to now plus its range, soonest
/// first, at most its count and never more than 10 (L2-106 AC5).
/// </summary>
public static class EventsList
{
    public static async Task<EventsListFound> FindAsync(IAppDbContext db, CardSettings settings, DateTimeOffset now, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(db);
        ArgumentNullException.ThrowIfNull(settings);
        var until = now.AddDays(RangeDays(settings["range"]));
        var events = await LatestEvents.Matching(db, settings)
            .Where(item => item.StartsAtUtc >= now && item.StartsAtUtc <= until)
            .OrderBy(item => item.StartsAtUtc).ThenBy(item => item.Id)
            .Take(CardCounts.Of(settings))
            .AsNoTracking()
            .Select(item => new CardListEventDto(
                item.PublicId,
                item.Title!,
                item.StartsAtUtc,
                item.TimeZone,
                item.PlaceName,
                item.Provenance.OrderBy(entry => entry.FirstSeenAt).Select(entry => entry.Url).First()))
            .ToListAsync(cancellationToken).ConfigureAwait(false);
        var region = await CardCounts.RegionNameAsync(db, settings, cancellationToken).ConfigureAwait(false);
        return new EventsListFound(events, region);
    }

    private static int RangeDays(string? range) => range switch
    {
        "30d" => 30,
        "90d" => 90,
        _ => 7,
    };
}

/// <summary>What the list cards share: their count, bounded to 3 to 10, and the region they name.</summary>
internal static class CardCounts
{
    /// <summary>The card's count setting, 5 when it has none, never more than 10 (L2-106 AC5).</summary>
    public static int Of(CardSettings settings) =>
        int.TryParse(settings["count"], System.Globalization.NumberStyles.None, System.Globalization.CultureInfo.InvariantCulture, out var count)
            ? Math.Clamp(count, CardCatalogue.MinCount, CardCatalogue.MaxCount)
            : 5;

    /// <summary>The name of the one region the card is narrowed to, or null for any region.</summary>
    public static async Task<string?> RegionNameAsync(IAppDbContext db, CardSettings settings, CancellationToken cancellationToken)
    {
        if (settings["region"] is not { } region || region == "any")
        {
            return null;
        }

        return await db.Regions.AsNoTracking().Where(row => row.Slug == region).Select(row => row.Name)
            .SingleOrDefaultAsync(cancellationToken).ConfigureAwait(false) ?? region;
    }
}

/// <summary>An events-list card: its upcoming events, or none (L2-102 AC2, L2-106 AC4).</summary>
internal sealed class EventsListReader(IAppDbContext db) : ICardDataReader
{
    public CardType Type => CardType.EventsList;

    public async Task<CardDataDto> ReadAsync(DashboardCard card, DateTimeOffset now, CancellationToken cancellationToken)
    {
        var found = await EventsList.FindAsync(db, card.Settings, now, cancellationToken).ConfigureAwait(false);
        return new EventsListCardDataDto(card.PublicId, found.Events.Count == 0 ? "empty" : "ready", now, found.Events, found.Region);
    }
}
