using Keryx.Application.Abstractions;
using Keryx.Application.Audit;
using Keryx.Domain.Audit;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Application.Dashboards;

/// <summary>Makes one of the caller's dashboards their default (L2-101 AC6).</summary>
public sealed record SetDefaultDashboard(string Id) : IRequest<DashboardDto>;

/// <summary>
/// Points the caller's <c>StaffDashboards</c> row at the dashboard, so the list names it as the
/// default and the bare address opens it from then on, and records <c>dashboard_default_set</c>.
/// A dashboard that is already the default changes nothing and records nothing.
/// </summary>
internal sealed class SetDefaultDashboardHandler(IAppDbContext db, DashboardAccess access, IAuditTrail audit)
    : IRequestHandler<SetDefaultDashboard, DashboardDto>
{
    public async Task<DashboardDto> Handle(SetDefaultDashboard request, CancellationToken cancellationToken)
    {
        var dashboard = await access.LoadOwnedAsync(request.Id, tracked: false, cancellationToken).ConfigureAwait(false);
        var row = await db.StaffDashboards.SingleAsync(row => row.OwnerSubjectId == dashboard.OwnerSubjectId, cancellationToken).ConfigureAwait(false);
        if (row.DefaultDashboardId != dashboard.Id)
        {
            row.MakeDefault(dashboard.Id);
            audit.Record(AuditAction.DashboardDefaultSet, dashboard.PublicId);
            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }

        return await access.ToDtoAsync(dashboard, cancellationToken).ConfigureAwait(false);
    }
}
