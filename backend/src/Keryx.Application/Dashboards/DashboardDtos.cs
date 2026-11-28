using System.Text.Json;
using Keryx.Domain.Dashboards;

namespace Keryx.Application.Dashboards;

/// <summary>A dashboard in its owner's list, with its cards' sizes in order for the loading skeleton (L2-109 AC1).</summary>
public sealed record DashboardSummaryDto(string Id, string Name, bool IsDefault, int CardCount, IReadOnlyList<string> Sizes, DateTimeOffset CreatedAt);

/// <summary>A page of the caller's dashboards, oldest first, and the id of their default.</summary>
public sealed record DashboardPageDto(IReadOnlyList<DashboardSummaryDto> Items, int Total, int Page, int PageSize, string DefaultId);

/// <summary>The words a dashboard's enumerations are written as: <c>latest_event</c>, <c>large</c>.</summary>
public static class DashboardWords
{
    public static string Type(CardType type) => JsonNamingPolicy.SnakeCaseLower.ConvertName(type.ToString());

    public static string Size(CardSize size) => JsonNamingPolicy.SnakeCaseLower.ConvertName(size.ToString());
}
