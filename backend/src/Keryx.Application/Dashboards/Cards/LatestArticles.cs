using Keryx.Application.Abstractions;
using Keryx.Application.Catalogue;
using Keryx.Domain.Dashboards;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Application.Dashboards.Cards;

/// <summary>
/// One article as a latest-articles card shows it (L2-102 AC2): its title (null when the source
/// gave none), its organization's and region's names, its status word, when it was listed and its
/// link. Source text is data, shown as text and linked only as http(s) by the client (L2-102 AC7).
/// </summary>
public sealed record CardArticleDto(string Id, string? Title, string? Organization, string Region, string Status, DateTimeOffset ListedAt, string Url);

/// <summary>
/// Finds a latest-articles card's articles from its settings: those of its status (<c>any</c>
/// keeps every one), region and category, newest listed first, at most its count and never more
/// than 10 (L2-106 AC5).
/// </summary>
public static class LatestArticles
{
    public static async Task<IReadOnlyList<CardArticleDto>> FindAsync(IAppDbContext db, CardSettings settings, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(db);
        ArgumentNullException.ThrowIfNull(settings);
        // Only an article with an http(s) link is served (L2-112 AC3).
        var articles = db.Articles.AsNoTracking()
            .Where(article => article.Url.StartsWith(WebLinks.Http) || article.Url.StartsWith(WebLinks.Https));
        if (settings["status"] is { } status && status != "any")
        {
            var wanted = ListAdminArticles.StatusOf(status);
            articles = articles.Where(article => article.Status == wanted);
        }

        if (settings["region"] is { } region && region != "any")
        {
            articles = articles.Where(article => article.RegionSlug == region);
        }

        if (settings["category"] is { } category && category != "any")
        {
            articles = articles.Where(article => article.Category == category);
        }

        var found = await articles
            .OrderByDescending(article => article.ListedAt).ThenByDescending(article => article.Id)
            .Take(CardCounts.Of(settings))
            .Select(article => new
            {
                article.PublicId,
                article.Title,
                Organization = article.Organization == null ? null : article.Organization.Name,
                article.RegionSlug,
                article.Status,
                article.ListedAt,
                article.Url,
            })
            .ToListAsync(cancellationToken).ConfigureAwait(false);
        var slugs = found.Select(article => article.RegionSlug).Distinct().ToList();
        var regions = await db.Regions.AsNoTracking().Where(row => slugs.Contains(row.Slug))
            .ToDictionaryAsync(row => row.Slug, row => row.Name, cancellationToken).ConfigureAwait(false);
        return [.. found.Select(article => new CardArticleDto(
            article.PublicId, article.Title, article.Organization, regions.GetValueOrDefault(article.RegionSlug, article.RegionSlug),
            GetAdminArticleHandler.StatusWord(article.Status), article.ListedAt, article.Url))];
    }
}

/// <summary>A latest-articles card: its newest articles, or none (L2-102 AC2, L2-106 AC4).</summary>
internal sealed class LatestArticlesReader(IAppDbContext db) : ICardDataReader
{
    public CardType Type => CardType.LatestArticles;

    public async Task<CardDataDto> ReadAsync(DashboardCard card, DateTimeOffset now, CancellationToken cancellationToken)
    {
        var found = await LatestArticles.FindAsync(db, card.Settings, cancellationToken).ConfigureAwait(false);
        return new LatestArticlesCardDataDto(card.PublicId, found.Count == 0 ? "empty" : "ready", now, found);
    }
}
