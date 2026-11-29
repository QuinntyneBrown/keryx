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

internal sealed class GetDashboardHandler(DashboardAccess access, IAppDbContext db) : IRequestHandler<GetDashboard, DashboardDto>
{
    public async Task<DashboardDto> Handle(GetDashboard request, CancellationToken cancellationToken)
    {
        var dashboard = await access.LoadOwnedAsync(request.Id, tracked: false, cancellationToken).ConfigureAwait(false);
        var isDefault = await access.IsDefaultAsync(dashboard, cancellationToken).ConfigureAwait(false);
        // One query names every source feed card's source, its made title (decision 22).
        var sourceNames = await SourceFeed.NamesAsync(db, dashboard.Cards, cancellationToken).ConfigureAwait(false);
        return DashboardDto.Of(dashboard, isDefault, sourceNames);
    }
}
