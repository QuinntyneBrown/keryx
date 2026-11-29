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
/// none), its source's name and the time the run stored it (ADR 0026).
/// </summary>
public sealed record LiveFeedItemDto(string Key, string Kind, string? Title, string SourceName, DateTimeOffset At);

/// <summary>
/// Finds a live feed's items (L2-102 AC2, L2-107 AC1): while a collection runs, the items it has
/// newly stored so far, newest first, filtered by the card's Show setting, at most the 50 the card
/// holds (ADR 0026).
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
            return (null, []);
        }

        var staged = db.StagedArticles.AsNoTracking().Where(row => row.RunId == current.Id && row.Action == StagedAction.Add);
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
            [.. rows.Select(row => new LiveFeedItemDto(Key(row.Url), row.IsEvent ? "event" : "article", row.Title, row.SourceName, row.StagedAt))]);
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
