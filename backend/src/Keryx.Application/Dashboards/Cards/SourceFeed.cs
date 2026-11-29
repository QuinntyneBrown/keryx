using Keryx.Application.Abstractions;
using Keryx.Domain.Dashboards;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Application.Dashboards.Cards;

/// <summary>A source feed card's source: its id, and its name, or null once it no longer exists at all.</summary>
public sealed record CardSourceDto(string Id, string? Name);

/// <summary>One of a source's articles as its feed card shows it: its title (null when the source gave none), when it was listed and its link.</summary>
public sealed record CardFeedItemDto(string Id, string? Title, DateTimeOffset ListedAt, string Url);

/// <summary>What a source feed card found: its source, whether it is removed, and its newest articles.</summary>
public sealed record SourceFeedFound(CardSourceDto Source, bool Removed, IReadOnlyList<CardFeedItemDto> Items);

/// <summary>
/// Finds a source feed card's articles: those its source collected, newest listed first, at most
/// its count and never more than 10 (L2-106 AC5). A removed source keeps its name and lists
/// nothing; a source that no longer exists has no name (L2-102 AC6).
/// </summary>
public static class SourceFeed
{
    public static async Task<SourceFeedFound> FindAsync(IAppDbContext db, CardSettings settings, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(db);
        ArgumentNullException.ThrowIfNull(settings);
        var publicId = settings["source"] ?? string.Empty;
        // A removed source is a mark, so it is read past the filter that hides it.
        var source = await db.Sources.AsNoTracking().IgnoreQueryFilters()
            .Where(row => row.PublicId == publicId)
            .Select(row => new { row.Id, row.OrganizationName, row.RemovedAt })
            .SingleOrDefaultAsync(cancellationToken).ConfigureAwait(false);
        if (source is null || source.RemovedAt is not null)
        {
            return new SourceFeedFound(new CardSourceDto(publicId, source?.OrganizationName), Removed: true, []);
        }

        var items = await db.Articles.AsNoTracking()
            .Where(article => article.SourceId == source.Id)
            .Where(article => article.Url.StartsWith(WebLinks.Http) || article.Url.StartsWith(WebLinks.Https))
            .OrderByDescending(article => article.ListedAt).ThenByDescending(article => article.Id)
            .Take(CardCounts.Of(settings))
            .Select(article => new CardFeedItemDto(article.PublicId, article.Title, article.ListedAt, article.Url))
            .ToListAsync(cancellationToken).ConfigureAwait(false);
        return new SourceFeedFound(new CardSourceDto(publicId, source.OrganizationName), Removed: false, items);
    }

    /// <summary>The names of these source feed cards' sources, removed ones too, by card: what the dashboard read gives as <c>source_name</c>.</summary>
    public static async Task<IReadOnlyDictionary<string, string>> NamesAsync(IAppDbContext db, IEnumerable<DashboardCard> cards, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(db);
        var sources = cards.Where(card => card.Type == CardType.SourceFeed)
            .Select(card => (Card: card.PublicId, Source: card.Settings["source"]))
            .Where(pair => pair.Source is not null)
            .ToList();
        if (sources.Count == 0)
        {
            return new Dictionary<string, string>(StringComparer.Ordinal);
        }

        var ids = sources.Select(pair => pair.Source!).Distinct().ToList();
        var names = await db.Sources.AsNoTracking().IgnoreQueryFilters()
            .Where(row => ids.Contains(row.PublicId))
            .ToDictionaryAsync(row => row.PublicId, row => row.OrganizationName, cancellationToken).ConfigureAwait(false);
        return sources.Where(pair => names.ContainsKey(pair.Source!))
            .ToDictionary(pair => pair.Card, pair => names[pair.Source!], StringComparer.Ordinal);
    }
}

/// <summary>A source feed card: its source's newest articles, none, or its source removed (L2-102 AC2, AC6; L2-106 AC4).</summary>
internal sealed class SourceFeedReader(IAppDbContext db) : ICardDataReader
{
    public CardType Type => CardType.SourceFeed;

    public async Task<CardDataDto> ReadAsync(DashboardCard card, DateTimeOffset now, CancellationToken cancellationToken)
    {
        var found = await SourceFeed.FindAsync(db, card.Settings, cancellationToken).ConfigureAwait(false);
        var state = found.Removed ? "source_removed" : found.Items.Count == 0 ? "empty" : "ready";
        return new SourceFeedCardDataDto(card.PublicId, state, now, found.Source, found.Items);
    }
}
