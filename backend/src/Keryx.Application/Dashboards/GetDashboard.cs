using System.Globalization;
using System.Text.Json.Serialization;
using Keryx.Application.Abstractions;
using Keryx.Application.Audit;
using Keryx.Application.Dashboards.Cards;
using Keryx.Application.Errors;
using Keryx.Domain;
using Keryx.Domain.Dashboards;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Application.Dashboards;

/// <summary>
/// One card of a dashboard: its settings by name, a count as a number (L2-102); a source feed card
/// also names its source, its made title, which is left out once the source no longer exists.
/// </summary>
public sealed record DashboardCardDto(
    string Id,
    string Type,
    string? Title,
    IReadOnlyDictionary<string, object> Settings,
    string Size,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? SourceName = null);

/// <summary>One dashboard with its cards in their saved order, at most 24 (L2-108 AC3).</summary>
public sealed record DashboardDto(string Id, string Name, bool IsDefault, int Version, IReadOnlyList<DashboardCardDto> Cards)
{
    internal static DashboardDto Of(Dashboard dashboard, bool isDefault, IReadOnlyDictionary<string, string> sourceNames) => new(
        dashboard.PublicId,
        dashboard.Name,
        isDefault,
        dashboard.Version,
        [.. dashboard.Cards.OrderBy(card => card.Position).Take(Dashboard.MaxCards).Select(card => new DashboardCardDto(
            card.PublicId, DashboardWords.Type(card.Type), card.Title, Settings(card.Settings), DashboardWords.Size(card.Size),
            sourceNames.GetValueOrDefault(card.PublicId)))]);

    /// <summary>A count is written as a number; every other setting as its word.</summary>
    private static Dictionary<string, object> Settings(CardSettings settings) =>
        settings.Values.ToDictionary(
            pair => pair.Key,
            pair => pair.Key == "count" && int.TryParse(pair.Value, NumberStyles.None, CultureInfo.InvariantCulture, out var count) ? count : (object)pair.Value,
            StringComparer.Ordinal);
}

/// <summary>The dashboard does not exist or is not the caller's: the two are not told apart (L2-100 AC5).</summary>
public sealed class DashboardNotFoundException()
    : KeryxException(404, "dashboard_not_found", "The dashboard was not found.");

/// <summary>Reads only the caller's own dashboards (L2-100 AC5, L2-101 AC9).</summary>
internal sealed class DashboardAccess(IAppDbContext db, ICurrentStaff staff)
{
    /// <summary>
    /// The caller's dashboard with this id, with its cards. A malformed id, an unknown one and
    /// another person's all throw <see cref="DashboardNotFoundException"/>.
    /// </summary>
    public async Task<Dashboard> LoadOwnedAsync(string id, bool tracked, CancellationToken cancellationToken)
    {
        if (!PublicIds.IsWellFormed(id, "dsh"))
        {
            throw new DashboardNotFoundException();
        }

        var owner = staff.SubjectId;
        var dashboards = tracked ? db.Dashboards : db.Dashboards.AsNoTracking();
        return await dashboards.Include(dashboard => dashboard.Cards)
            .SingleOrDefaultAsync(dashboard => dashboard.PublicId == id && dashboard.OwnerSubjectId == owner, cancellationToken)
            .ConfigureAwait(false) ?? throw new DashboardNotFoundException();
    }

    /// <summary>
    /// The caller's dashboard, tracked for a change made from the version <paramref name="ifMatch"/>
    /// names (<c>"7"</c>, L2-105 AC2). No version is <see cref="IfMatchRequiredException"/>; any
    /// other than the stored one, weak or malformed, is <see cref="DashboardConflictException"/>.
    /// </summary>
    public async Task<Dashboard> LoadForChangeAsync(string id, string? ifMatch, CancellationToken cancellationToken)
    {
        var dashboard = await LoadOwnedAsync(id, tracked: true, cancellationToken).ConfigureAwait(false);
        if (string.IsNullOrWhiteSpace(ifMatch))
        {
            throw new IfMatchRequiredException();
        }

        if (ifMatch.Trim() != "\"" + dashboard.Version.ToString(CultureInfo.InvariantCulture) + "\"")
        {
            throw new DashboardConflictException();
        }

        return dashboard;
    }

    /// <summary>
    /// Saves a change and its audit entry together. A change saved by another request between the
    /// version check and this save moved the version on, and ends as a conflict too.
    /// </summary>
    public async Task SaveAsync(CancellationToken cancellationToken)
    {
        try
        {
            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }
        catch (DbUpdateConcurrencyException)
        {
            throw new DashboardConflictException();
        }
    }

    /// <summary>The dashboard as the API answers it, with its source feed cards' names (decision 22).</summary>
    public async Task<DashboardDto> ToDtoAsync(Dashboard dashboard, CancellationToken cancellationToken)
    {
        var isDefault = await IsDefaultAsync(dashboard, cancellationToken).ConfigureAwait(false);
        var sourceNames = await SourceFeed.NamesAsync(db, dashboard.Cards, cancellationToken).ConfigureAwait(false);
        return DashboardDto.Of(dashboard, isDefault, sourceNames);
    }

    /// <summary>Whether this dashboard is the caller's default.</summary>
    public Task<bool> IsDefaultAsync(Dashboard dashboard, CancellationToken cancellationToken)
    {
        var owner = staff.SubjectId;
        return db.StaffDashboards.AsNoTracking()
            .AnyAsync(row => row.OwnerSubjectId == owner && row.DefaultDashboardId == dashboard.Id, cancellationToken);
    }
}

/// <summary>One of the caller's dashboards by its id (L2-100 AC4).</summary>
public sealed record GetDashboard(string Id) : IRequest<DashboardDto>;

internal sealed class GetDashboardHandler(DashboardAccess access) : IRequestHandler<GetDashboard, DashboardDto>
{
    public async Task<DashboardDto> Handle(GetDashboard request, CancellationToken cancellationToken)
    {
        var dashboard = await access.LoadOwnedAsync(request.Id, tracked: false, cancellationToken).ConfigureAwait(false);
        return await access.ToDtoAsync(dashboard, cancellationToken).ConfigureAwait(false);
    }
}
