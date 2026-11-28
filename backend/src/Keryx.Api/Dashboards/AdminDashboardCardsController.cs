using Keryx.Api.Errors;
using Keryx.Application.Dashboards;
using Keryx.Application.Dashboards.Cards;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Keryx.Api.Dashboards;

/// <summary>The cards of a staff member's own dashboard (L2-106). Each action sends one request and checks nothing.</summary>
[ApiController]
[Route("admin/v1/dashboards/{id}/cards")]
[Authorize(Policy = "Staff")]
public sealed class AdminDashboardCardsController(ISender sender) : ControllerBase
{
    /// <summary>One card's data, read from its saved settings; the request takes no query of its own.</summary>
    [HttpGet("{cardId}/data")]
    [ProducesErrorCode(StatusCodes.Status404NotFound, "dashboard_not_found")]
    [ProducesErrorCode(StatusCodes.Status404NotFound, "card_not_found")]
    [ProducesErrorCode(StatusCodes.Status501NotImplemented, "card_type_unavailable")]
    public Task<CardDataDto> Data(string id, string cardId, CancellationToken cancellationToken) =>
        sender.Send(new GetCardData(id, cardId), cancellationToken);
}
