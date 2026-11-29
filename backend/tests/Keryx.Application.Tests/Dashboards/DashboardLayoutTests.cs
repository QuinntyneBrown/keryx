using Keryx.Domain.Dashboards;

namespace Keryx.Application.Tests.Dashboards;

// Unit Test
// Traces to: L2-104 AC4, AC6; L2-108 AC4
// Description: A layout is the dashboard's cards once each, in a new order, each with one of the
// five sizes; anything else is refused. One case per refusal, named as the acceptance test through
// the API names it (SaveLayoutTests). Arranging writes the order as dense positions and the
// sizes, and says whether anything changed.
public sealed class DashboardLayoutTests
{
    private static readonly DateTimeOffset Now = new(2026, 11, 29, 14, 46, 0, TimeSpan.Zero);

    public static TheoryData<string> Refusals { get; } = new()
    {
        "left_out",
        "twice",
        "not_on_the_dashboard",
        "one_too_many",
        "unknown_size",
        "empty",
        "absent",
    };

    [Theory]
    [MemberData(nameof(Refusals))]
    public void Given_a_layout_that_is_not_the_cards_once_each_When_it_is_checked_Then_it_is_refused(string refusal)
    {
        var dashboard = Dashboard.CreateDefault("staff-one", Now);
        var stored = Stored(dashboard);

        IReadOnlyList<CardPlacement>? layout = refusal switch
        {
            "left_out" => [.. stored.Take(8)],
            "twice" => [.. stored.Take(8), stored[0]],
            "not_on_the_dashboard" => [.. stored.Take(8), new CardPlacement("crd_aaaaaaaaaaaa", CardSize.Small)],
            "one_too_many" => [.. stored, new CardPlacement("crd_aaaaaaaaaaaa", CardSize.Small)],
            "unknown_size" => [.. stored.Take(8), new CardPlacement(stored[8].CardId, null)],
            "empty" => [],
            "absent" => null,
            _ => throw new ArgumentOutOfRangeException(nameof(refusal)),
        };

        Assert.False(dashboard.IsLayout(layout));
    }

    [Fact]
    public void Given_the_cards_reversed_with_the_first_full_When_arranged_Then_positions_and_sizes_follow_the_layout()
    {
        var dashboard = Dashboard.CreateDefault("staff-one", Now);
        var layout = Stored(dashboard).AsEnumerable().Reverse()
            .Select((placement, index) => placement with { Size = index == 0 ? CardSize.Full : CardSize.Small }).ToList();

        Assert.True(dashboard.IsLayout(layout));
        Assert.True(dashboard.Arrange(layout));

        Assert.Equal(layout, Stored(dashboard));
        Assert.Equal(Enumerable.Range(0, 9), dashboard.Cards.Select(card => card.Position).Order());
    }

    [Fact]
    public void Given_the_stored_layout_When_arranged_Then_nothing_changes()
    {
        var dashboard = Dashboard.CreateDefault("staff-one", Now);

        Assert.False(dashboard.Arrange(Stored(dashboard)));
    }

    private static List<CardPlacement> Stored(Dashboard dashboard) =>
        [.. dashboard.Cards.OrderBy(card => card.Position).Select(card => new CardPlacement(card.PublicId, card.Size))];
}
