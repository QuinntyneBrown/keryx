using Keryx.Application.Abstractions;
using Keryx.Application.Audit;
using Keryx.Domain.Audit;
using Keryx.Domain.Dashboards;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Application.Dashboards;

/// <summary>
/// Gives a staff member "My dashboard" on their first visit (L2-100 AC2), once (AC3, ADR 0020):
/// the key of <see cref="StaffDashboards"/> refuses a second creation, and the request that loses
/// the race discards its rows and reads the one the other made.
/// </summary>
internal sealed class DefaultDashboard(IAppDbContext db, ICurrentStaff staff, IAuditTrail audit, TimeProvider time)
{
    public async Task EnsureAsync(CancellationToken cancellationToken)
    {
        var owner = staff.SubjectId;
        if (await db.StaffDashboards.AnyAsync(row => row.OwnerSubjectId == owner, cancellationToken).ConfigureAwait(false))
        {
            return;
        }

        var dashboard = Dashboard.CreateDefault(owner, time.GetUtcNow());
        var row = StaffDashboards.Of(dashboard);
        db.Dashboards.Add(dashboard);
        db.StaffDashboards.Add(row);
        audit.Record(AuditAction.DashboardCreated, dashboard.PublicId);
        try
        {
            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }
        catch (DbUpdateException)
        {
            // Another request created the default first: this one's rows are dropped, and the
            // read that follows finds the one dashboard it made.
            db.StaffDashboards.Entry(row).State = EntityState.Detached;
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
}
