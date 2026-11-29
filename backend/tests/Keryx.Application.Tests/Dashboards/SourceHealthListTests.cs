using Keryx.Application.Dashboards.Cards;
using Keryx.Domain.Collection;
using Keryx.Domain.Dashboards;
using Keryx.Domain.Sources;
using Keryx.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Application.Tests.Dashboards;

// Unit Test
// Traces to: L2-102 AC2; L2-106 AC5; L2-045 AC2
// Description: A failing-sources card lists at most its count of failing sources, in Overview's
// order of their worst open issue (errors first, then the longest streak), and sources whose issue
// is muted after them. One case per count, against the same twelve failing sources.
public sealed class SourceHealthListTests : IAsyncDisposable
{
    private static readonly DateTimeOffset Now = new(2026, 11, 28, 14, 46, 0, TimeSpan.Zero);
    private static readonly string[] Unsorted = ["Zion Runners", "Agape Cyclists"];

    private readonly KeryxDbContext db = new(new DbContextOptionsBuilder<KeryxDbContext>()
        .UseInMemoryDatabase("source-health-" + Guid.NewGuid().ToString("N")).Options);

    public ValueTask DisposeAsync() => db.DisposeAsync();

    [Theory]
    [InlineData("3", "Source 11|Source 10|Source 09")]
    [InlineData("5", "Source 11|Source 10|Source 09|Source 08|Source 07")]
    // Ten: the nine errors by streak, then the warning; the muted one is left out.
    [InlineData("10", "Source 11|Source 10|Source 09|Source 08|Source 07|Source 06|Source 05|Source 04|Source 03|Source 01")]
    public async Task Given_twelve_failing_sources_When_a_card_of_this_count_reads_Then_it_lists_the_worst_first(string count, string expected)
    {
        var sources = Enumerable.Range(0, 12)
            .Select(index => Source.Add(SourceKind.Rss, $"https://example.org/{index}/feed", $"Source {index:00}", "toronto", Now.AddDays(-30)))
            .ToList();
        foreach (var source in sources)
        {
            source.RecordFetchFailed(Now.AddHours(-1), "failed");
        }

        db.Sources.AddRange(sources);
        await db.SaveChangesAsync(TestContext.Current.CancellationToken);
        var issues = new List<RunIssue>();
        // Sources 03 to 11 have errors whose streak grows with their number; 01 a warning; 00 a muted
        // error; 02 no issue at all, so it comes last by name.
        foreach (var index in Enumerable.Range(3, 9))
        {
            var issue = RunIssue.ForSource(RunWorker.Collection, IssueSeverity.Error, IssueKind.SourceTimeout, sources[index].Id, "Timed out.", Now.AddDays(-1));
            for (var run = 0; run < index; run++)
            {
                issue.Continue("Timed out.");
            }

            issues.Add(issue);
        }

        issues.Add(RunIssue.ForSource(RunWorker.Collection, IssueSeverity.Warning, IssueKind.ItemsHeld, sources[1].Id, "Held.", Now.AddDays(-1)));
        var muted = RunIssue.ForSource(RunWorker.Collection, IssueSeverity.Error, IssueKind.SourceBlocked, sources[0].Id, "Blocked.", Now.AddDays(-1));
        issues.Add(muted);
        db.RunIssues.AddRange(issues);
        await db.SaveChangesAsync(TestContext.Current.CancellationToken);
        db.Entry(muted).Property(issue => issue.State).CurrentValue = IssueState.Muted;
        await db.SaveChangesAsync(TestContext.Current.CancellationToken);
        var settings = CardCatalogue.Validate(CardType.SourceHealth, new Dictionary<string, string> { ["count"] = count }).Settings!;

        var found = await SourceHealthList.FindAsync(db, settings, TestContext.Current.CancellationToken);

        Assert.Equal(expected, string.Join('|', found.Select(source => source.SourceName)));
    }

    [Fact]
    public async Task Given_failing_sources_with_no_open_issue_When_read_Then_they_come_by_name_with_no_issue()
    {
        var sources = Unsorted
            .Select(name => Source.Add(SourceKind.Rss, $"https://example.org/{name.Length}/feed", name, "toronto", Now.AddDays(-30)))
            .ToList();
        sources.ForEach(source => source.RecordFetchFailed(Now.AddHours(-1), "failed"));
        db.Sources.AddRange(sources);
        await db.SaveChangesAsync(TestContext.Current.CancellationToken);
        var settings = CardCatalogue.Validate(CardType.SourceHealth, new Dictionary<string, string>()).Settings!;

        var found = await SourceHealthList.FindAsync(db, settings, TestContext.Current.CancellationToken);

        Assert.Equal(["Agape Cyclists", "Zion Runners"], found.Select(source => source.SourceName));
        Assert.All(found, source => Assert.Null(source.Issue));
    }
}
