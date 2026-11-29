using Keryx.Application.Abstractions;
using Keryx.Application.Runs;
using Keryx.Domain.Collection;
using Keryx.Domain.Dashboards;
using Keryx.Domain.Sources;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Application.Dashboards.Cards;

/// <summary>A failing source's most severe open issue, as Overview's issue card shows it, and the run it last occurred in.</summary>
public sealed record CardIssueDto(string Id, string RunId, string Severity, string Kind, int ConsecutiveRuns, DateTimeOffset Since);

/// <summary>A failing source and its most severe open issue, or null when its issue is muted.</summary>
public sealed record CardFailingSourceDto(string SourceId, string SourceName, CardIssueDto? Issue);

/// <summary>
/// Finds a failing-sources card's sources: those the failing-sources metric counts (not removed,
/// failing), each with its most severe open issue (muted and closed ones are not open), in
/// Overview's order (L2-045: errors first, then the longest streak, then the oldest); sources with
/// no open issue last by name; at most its count and never more than 10 (L2-106 AC5).
/// </summary>
public static class SourceHealthList
{
    public static async Task<IReadOnlyList<CardFailingSourceDto>> FindAsync(IAppDbContext db, CardSettings settings, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(db);
        ArgumentNullException.ThrowIfNull(settings);
        // The query filter on Sources already leaves out removed sources.
        var failing = await db.Sources.AsNoTracking()
            .Where(source => source.Health == SourceHealth.Failing)
            .Select(source => new { source.Id, source.PublicId, source.OrganizationName })
            .ToListAsync(cancellationToken).ConfigureAwait(false);
        var ids = failing.Select(source => source.Id).ToList();
        var issues = await db.RunIssues.AsNoTracking()
            .Where(issue => issue.State == IssueState.Open && issue.SourceId != null && ids.Contains(issue.SourceId.Value))
            .OrderBy(issue => issue.Severity).ThenByDescending(issue => issue.ConsecutiveRuns).ThenBy(issue => issue.Since).ThenBy(issue => issue.Id)
            .ToListAsync(cancellationToken).ConfigureAwait(false);
        // Each source's first issue in Overview's order is its most severe.
        var worst = issues.GroupBy(issue => issue.SourceId!.Value).Select(group => group.First()).ToList();
        var count = CardCounts.Of(settings);
        var chosen = worst.Take(count).ToList();
        var chosenIds = chosen.Select(issue => issue.Id).ToList();
        // The run each issue last occurred in, which its card opens (L2-045 AC3), as Overview reads it.
        var runs = await db.RunIssues.AsNoTracking()
            .Where(issue => chosenIds.Contains(issue.Id))
            .Select(issue => new
            {
                issue.Id,
                RunId = db.IssueOccurrences.Where(occurrence => occurrence.IssueId == issue.Id)
                    .OrderByDescending(occurrence => occurrence.OccurredAt).ThenByDescending(occurrence => occurrence.Id)
                    .Select(occurrence => occurrence.Run.PublicId).FirstOrDefault(),
            })
            .ToDictionaryAsync(found => found.Id, found => found.RunId ?? string.Empty, cancellationToken).ConfigureAwait(false);
        var byId = failing.ToDictionary(source => source.Id);
        var withIssue = chosen.Select(issue =>
        {
            var source = byId[issue.SourceId!.Value];
            return new CardFailingSourceDto(source.PublicId, source.OrganizationName, new CardIssueDto(
                issue.PublicId, runs.GetValueOrDefault(issue.Id, string.Empty), RunWords.Severity(issue.Severity), RunWords.Kind(issue.Kind),
                issue.ConsecutiveRuns, issue.Since));
        });
        var withIssueIds = worst.Select(issue => issue.SourceId!.Value).ToHashSet();
        var withoutIssue = failing.Where(source => !withIssueIds.Contains(source.Id))
            .OrderBy(source => source.OrganizationName, StringComparer.Ordinal).ThenBy(source => source.Id)
            .Select(source => new CardFailingSourceDto(source.PublicId, source.OrganizationName, null));
        return [.. withIssue.Concat(withoutIssue).Take(count)];
    }
}

/// <summary>A failing-sources card: its failing sources, or none (L2-102 AC2, L2-106 AC4).</summary>
internal sealed class SourceHealthReader(IAppDbContext db) : ICardDataReader
{
    public CardType Type => CardType.SourceHealth;

    public async Task<CardDataDto> ReadAsync(DashboardCard card, DateTimeOffset now, CancellationToken cancellationToken)
    {
        var found = await SourceHealthList.FindAsync(db, card.Settings, cancellationToken).ConfigureAwait(false);
        return new SourceHealthCardDataDto(card.PublicId, found.Count == 0 ? "empty" : "ready", now, found);
    }
}
