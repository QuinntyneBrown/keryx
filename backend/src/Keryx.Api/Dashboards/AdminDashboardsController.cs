using Keryx.Application.Dashboards;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Keryx.Api.Dashboards;

/// <summary>A staff member's own dashboards (L2-100, L2-108). Each action sends one request and checks nothing.</summary>
[ApiController]
[Route("admin/v1/dashboards")]
[Authorize(Policy = "Staff")]
public sealed class AdminDashboardsController(ISender sender) : ControllerBase
{
    /// <summary>The caller's dashboards, oldest first; on a first visit this creates their default (ADR 0020).</summary>
    [HttpGet]
    public Task<DashboardPageDto> List(
        [FromQuery(Name = "page")] string? page,
        [FromQuery(Name = "page_size")] string? pageSize,
        CancellationToken cancellationToken) =>
        sender.Send(new ListDashboards(page, pageSize), cancellationToken);
}
