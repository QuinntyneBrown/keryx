using Keryx.Application.Abstractions;
using Keryx.Application.Audit;
using Keryx.Application.Errors;
using Keryx.Domain.Audit;
using Keryx.Domain.Dashboards;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Application.Dashboards;

/// <summary>Deletes one of the caller's dashboards with its cards (L2-101 AC7).</summary>
public sealed record DeleteDashboard(string Id) : IRequest<DeletedDashboardDto>;

/// <summary>What is left once a dashboard is deleted: the caller's default, to open in its place.</summary>
public sealed record DeletedDashboardDto(string DefaultId);

/// <summary>The caller's only dashboard (L2-101 AC8).</summary>
public sealed class LastDashboardException()
    : KeryxException(409, "last_dashboard", "Your only dashboard can't be deleted.");

/// <summary>
/// Deletes the dashboard and its cards (cascade) and records <c>dashboard_deleted</c>. The only
/// dashboard is refused; deleting the default makes the oldest remaining dashboard the default
/// (by <c>CreatedAt</c>, then <c>Id</c>). The owner's <see cref="StaffDashboards"/> version goes up
/// with it, so two deletes racing at two dashboards cannot both pass; the one that loses reads the
/// set again once.
/// </summary>
internal sealed class DeleteDashboardHandler(IAppDbContext db, DashboardAccess access, IAuditTrail audit)
    : IRequestHandler<DeleteDashboard, DeletedDashboardDto>
{
    public Task<DeletedDashboardDto> Handle(DeleteDashboard request, CancellationToken cancellationToken) =>
        DeleteAsync(request, retry: true, cancellationToken);

    private async Task<DeletedDashboardDto> DeleteAsync(DeleteDashboard request, bool retry, CancellationToken cancellationToken)
    {
        var dashboard = await access.LoadOwnedAsync(request.Id, tracked: true, cancellationToken).ConfigureAwait(false);
        var owner = dashboard.OwnerSubjectId;
        var row = await db.StaffDashboards.SingleAsync(row => row.OwnerSubjectId == owner, cancellationToken).ConfigureAwait(false);
        await db.StaffDashboards.Entry(row).ReloadAsync(cancellationToken).ConfigureAwait(false);
        var next = await db.Dashboards.AsNoTracking()
            .Where(other => other.OwnerSubjectId == owner && other.Id != dashboard.Id)
            .OrderBy(other => other.CreatedAt).ThenBy(other => other.Id)
            .Select(other => new { other.Id, other.PublicId })
            .FirstOrDefaultAsync(cancellationToken).ConfigureAwait(false) ?? throw new LastDashboardException();

        var defaultId = row.DefaultDashboardId == dashboard.Id ? next.PublicId : null;
        if (defaultId is not null)
        {
            row.MakeDefault(next.Id);
        }
        else
        {
            row.Touch();
        }

        db.Dashboards.Remove(dashboard);
        audit.Record(AuditAction.DashboardDeleted, dashboard.PublicId);
        try
        {
            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }
        catch (DbUpdateConcurrencyException) when (retry)
        {
            // Another change to the set or to this dashboard was saved first: this delete is
            // dropped, and the set is read again as it is now.
            Detach(dashboard);
            return await DeleteAsync(request, retry: false, cancellationToken).ConfigureAwait(false);
        }

        defaultId ??= await db.Dashboards.AsNoTracking().Where(other => other.Id == row.DefaultDashboardId)
            .Select(other => other.PublicId).SingleAsync(cancellationToken).ConfigureAwait(false);
        return new DeletedDashboardDto(defaultId);
    }

    private void Detach(Dashboard dashboard)
    {
        foreach (var card in dashboard.Cards.ToList())
        {
            db.DashboardCards.Entry(card).State = EntityState.Detached;
        }

        db.Dashboards.Entry(dashboard).State = EntityState.Detached;
        foreach (var entry in db.AuditEntries.Local.Where(entry => entry.TargetId == dashboard.PublicId).ToList())
        {
            db.AuditEntries.Entry(entry).State = EntityState.Detached;
        }
    }
}
