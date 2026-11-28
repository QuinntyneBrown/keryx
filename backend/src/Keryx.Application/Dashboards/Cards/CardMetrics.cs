using Keryx.Application.Abstractions;
using Keryx.Application.Consumer;
using Keryx.Domain.Clients;
using Keryx.Domain.Collection;
using Keryx.Domain.Dashboards;
using Keryx.Domain.Sources;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Application.Dashboards.Cards;

/// <summary>One metric: its count for the window ending now and for the window before, if it has one.</summary>
public sealed record MetricCount(int Value, int? Previous);

/// <summary>
/// The seven metrics of a metric card (Card catalogue and data design, L2-102 AC4). Each is one
/// count for the window ending now and one for the window before; the two counted now have no
/// window and no previous value.
/// </summary>
public static class CardMetrics
{
    public static async Task<MetricCount> CountAsync(IAppDbContext db, string metric, string? window, DateTimeOffset now, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(db);
        if (CardCatalogue.CountsNow.Contains(metric))
        {
            return new(await CountNowAsync(db, metric, cancellationToken).ConfigureAwait(false), null);
        }

        var span = Span(window);
        return metric switch
        {
            "upcoming_events" => new(
                await StartingAsync(db, now, now + span, cancellationToken).ConfigureAwait(false),
                await StartingAsync(db, now - span, now, cancellationToken).ConfigureAwait(false)),
            "api_requests" => await RequestsAsync(db, now, span, cancellationToken).ConfigureAwait(false),
            _ => new(
                await InWindowAsync(db, metric, now - span, now, cancellationToken).ConfigureAwait(false),
                await InWindowAsync(db, metric, now - span - span, now - span, cancellationToken).ConfigureAwait(false)),
        };
    }

    /// <summary>A window's length: 24 hours, 7 days or 30 days.</summary>
    public static TimeSpan Span(string? window) => window switch
    {
        "7d" => TimeSpan.FromDays(7),
        "30d" => TimeSpan.FromDays(30),
        _ => TimeSpan.FromHours(24),
    };

    private static Task<int> CountNowAsync(IAppDbContext db, string metric, CancellationToken cancellationToken) => metric == "needs_review"
        ? db.Articles.CountAsync(article => article.Status == PublicationStatus.NeedsReview, cancellationToken)
        : db.Sources.CountAsync(source => source.RemovedAt == null && source.Health == SourceHealth.Failing, cancellationToken);

    /// <summary>Records of the window after <paramref name="from"/> up to and including <paramref name="to"/>.</summary>
    private static Task<int> InWindowAsync(IAppDbContext db, string metric, DateTimeOffset from, DateTimeOffset to, CancellationToken cancellationToken) => metric switch
    {
        // Published now, of the articles first collected in the window: no history of decisions is needed.
        "articles_published" => db.Articles.CountAsync(
            article => article.CollectedAt > from && article.CollectedAt <= to && article.Status == PublicationStatus.Published, cancellationToken),
        "failed_runs" => db.Runs.CountAsync(
            run => run.Worker == RunWorker.Collection && run.Outcome == RunOutcome.Failed && run.FinishedAt > from && run.FinishedAt <= to, cancellationToken),
        _ => db.Articles.CountAsync(article => article.CollectedAt > from && article.CollectedAt <= to, cancellationToken),
    };

    /// <summary>Served events starting from <paramref name="from"/> until before <paramref name="to"/>.</summary>
    private static Task<int> StartingAsync(IAppDbContext db, DateTimeOffset from, DateTimeOffset to, CancellationToken cancellationToken) =>
        ServedRecordFilters.ServedEvents(db.Events).CountAsync(item => item.StartsAtUtc >= from && item.StartsAtUtc < to, cancellationToken);

    /// <summary>
    /// Requests counted by the hour: the window's hours end with the current one, as the API
    /// screen's last 24 hours do (L2-037), and the window before is as many hours again.
    /// </summary>
    private static async Task<MetricCount> RequestsAsync(IAppDbContext db, DateTimeOffset now, TimeSpan span, CancellationToken cancellationToken)
    {
        var start = ApiUsageHour.HourOf(now) - span + TimeSpan.FromHours(1);
        var before = start - span;
        var hours = await db.ApiUsageHours.Where(hour => hour.HourStart >= before)
            .Select(hour => new { hour.HourStart, hour.Requests }).ToListAsync(cancellationToken).ConfigureAwait(false);
        return new(
            hours.Where(hour => hour.HourStart >= start).Sum(hour => hour.Requests),
            hours.Where(hour => hour.HourStart < start).Sum(hour => hour.Requests));
    }
}
