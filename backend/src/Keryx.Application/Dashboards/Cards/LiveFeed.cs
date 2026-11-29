using System.Security.Cryptography;
using System.Text;
using Keryx.Application.Abstractions;
using Keryx.Domain.Catalogue;
using Keryx.Domain.Collection;
using Keryx.Domain.Dashboards;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Application.Dashboards.Cards;

/// <summary>The run a live feed follows: the run in progress, else the last that finished.</summary>
public sealed record LiveFeedRunDto(string Id, DateTimeOffset StartedAt, bool Running);

/// <summary>
/// One item of a live feed: a stable key (its canonical link, hashed, the same staged and
/// published), its kind (<c>article</c> or <c>event</c>), its title (null when the source gave
/// none), its source's name, the time the run stored it (ADR 0026) and the link it was fetched
/// from, its provenance, the same staged and published (L2-112 AC3).
/// </summary>
public sealed record LiveFeedItemDto(string Key, string Kind, string? Title, string SourceName, DateTimeOffset At, string Url);

/// <summary>
/// Finds a live feed's items (L2-102 AC2, L2-107 AC1): while a collection runs, the items it has
/// newly stored so far; otherwise, the items the last finished run first collected, an article
/// with a linked event being an event. Newest first, filtered by the card's Show setting, at most
/// the 50 the card holds (ADR 0026).
/// </summary>
public static class LiveFeed
{
    /// <summary>As many items as the card holds (L2-107 AC2), so none is missed between two reads (ADR 0026).</summary>
    public const int MaxItems = 50;

    public static async Task<(LiveFeedRunDto? Run, IReadOnlyList<LiveFeedItemDto> Items)> FindAsync(IAppDbContext db, CardSettings settings, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(db);
        ArgumentNullException.ThrowIfNull(settings);
        var show = settings["show"] ?? "all";
        var current = await db.Runs.AsNoTracking()
            .Where(run => run.Worker == RunWorker.Collection && run.Outcome == RunOutcome.Running)
            .OrderByDescending(run => run.StartedAt).ThenByDescending(run => run.Id)
            .Select(run => new { run.Id, run.PublicId, run.StartedAt })
            .FirstOrDefaultAsync(cancellationToken).ConfigureAwait(false);
        if (current is null)
        {
            return await LastRunAsync(db, show, cancellationToken).ConfigureAwait(false);
        }

        // Only an item with an http(s) link is served (L2-112 AC3).
        var staged = db.StagedArticles.AsNoTracking()
            .Where(row => row.RunId == current.Id && row.Action == StagedAction.Add)
            .Where(row => row.Url.StartsWith(WebLinks.Http) || row.Url.StartsWith(WebLinks.Https));
        staged = show switch
        {
            "articles" => staged.Where(row => row.EventStartsAtUtc == null),
            "events" => staged.Where(row => row.EventStartsAtUtc != null),
            _ => staged,
        };
        var rows = await staged
            .OrderByDescending(row => row.StagedAt).ThenByDescending(row => row.Id)
            .Take(MaxItems)
            .Select(row => new { row.Url, row.Title, row.SourceName, row.StagedAt, IsEvent = row.EventStartsAtUtc != null })
            .ToListAsync(cancellationToken).ConfigureAwait(false);
        return (
            new LiveFeedRunDto(current.PublicId, current.StartedAt, Running: true),
            [.. rows.Select(row => new LiveFeedItemDto(Key(row.Url), row.IsEvent ? "event" : "article", row.Title, row.SourceName, row.StagedAt, row.Url))]);
    }

    /// <summary>
    /// The last finished run's items: the articles it first collected, each at the time it was
    /// staged, which publish kept (ADR 0026); an article whose event it linked is an event.
    /// </summary>
    private static async Task<(LiveFeedRunDto? Run, IReadOnlyList<LiveFeedItemDto> Items)> LastRunAsync(IAppDbContext db, string show, CancellationToken cancellationToken)
    {
        var last = await db.Runs.AsNoTracking()
            .Where(run => run.Worker == RunWorker.Collection && run.Outcome != RunOutcome.Running)
            .OrderByDescending(run => run.StartedAt).ThenByDescending(run => run.Id)
            .Select(run => new { run.PublicId, run.StartedAt, run.FinishedAt })
            .FirstOrDefaultAsync(cancellationToken).ConfigureAwait(false);
        if (last is null)
        {
            return (null, []);
        }

        var collected = db.Articles.AsNoTracking()
            .Where(article => article.CollectedAt >= last.StartedAt)
            .Where(article => article.Url.StartsWith(WebLinks.Http) || article.Url.StartsWith(WebLinks.Https));
        if (last.FinishedAt is { } until)
        {
            collected = collected.Where(article => article.CollectedAt <= until);
        }

        var found = collected
            .Select(article => new
            {
                article.Id,
                article.Url,
                article.Title,
                article.CollectedAt,
                SourceName = article.Provenance.OrderBy(entry => entry.FirstSeenAt).Select(entry => entry.SourceName).First(),
                IsEvent = db.Events.Any(item => item.LinkedArticleId == article.Id),
            });
        found = show switch
        {
            "articles" => found.Where(row => !row.IsEvent),
            "events" => found.Where(row => row.IsEvent),
            _ => found,
        };
        var rows = await found
            .OrderByDescending(row => row.CollectedAt).ThenByDescending(row => row.Id)
            .Take(MaxItems)
            .ToListAsync(cancellationToken).ConfigureAwait(false);
        return (
            new LiveFeedRunDto(last.PublicId, last.StartedAt, Running: false),
            [.. rows.Select(row => new LiveFeedItemDto(Key(row.Url), row.IsEvent ? "event" : "article", row.Title, row.SourceName, row.CollectedAt, row.Url))]);
    }

    /// <summary>An item's key: the first 16 hex digits of its canonical link's SHA-256.</summary>
    public static string Key(string url) =>
        Convert.ToHexStringLower(SHA256.HashData(Encoding.UTF8.GetBytes(url)))[..16];
}

/// <summary>A live collection card: what the collection stores as it runs (L2-102 AC2, L2-107 AC1).</summary>
internal sealed class LiveFeedReader(IAppDbContext db) : ICardDataReader
{
    public CardType Type => CardType.LiveFeed;

    public async Task<CardDataDto> ReadAsync(DashboardCard card, DateTimeOffset now, CancellationToken cancellationToken)
    {
        var (run, items) = await LiveFeed.FindAsync(db, card.Settings, cancellationToken).ConfigureAwait(false);
        return new LiveFeedCardDataDto(card.PublicId, items.Count == 0 ? "empty" : "ready", now, run, items);
    }
}
