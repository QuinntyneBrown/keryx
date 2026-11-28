using Keryx.Api.Errors;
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
    [ProducesErrorCode(StatusCodes.Status400BadRequest, "invalid_page")]
    public Task<DashboardPageDto> List(
        [FromQuery(Name = "page")] string? page,
        [FromQuery(Name = "page_size")] string? pageSize,
        CancellationToken cancellationToken) =>
        sender.Send(new ListDashboards(page, pageSize), cancellationToken);

    /// <summary>One of the caller's dashboards with its cards; its version is the ETag.</summary>
    [HttpGet("{id}")]
    [ProducesErrorCode(StatusCodes.Status404NotFound, "dashboard_not_found")]
    public async Task<DashboardDto> Get(string id, CancellationToken cancellationToken)
    {
        var dashboard = await sender.Send(new GetDashboard(id), cancellationToken);
        Response.Headers.ETag = DashboardETag.Of(dashboard.Version);
        return dashboard;
    }
}

/// <summary>A dashboard's version as its entity tag: <c>"7"</c>.</summary>
internal static class DashboardETag
{
    public static string Of(int version) => "\"" + version.ToString(System.Globalization.CultureInfo.InvariantCulture) + "\"";
}
