using Keryx.Domain.Collection;

namespace Keryx.Application.Tests.Collection;

/// <summary>How a run's outcome follows from its stages and sources (L2-007).</summary>
public sealed class RunOutcomeTests
{
    private static readonly DateTimeOffset Now = new(2026, 11, 27, 17, 0, 0, TimeSpan.Zero);

    [Theory]
    // AC1: every stage done.
    [InlineData("done", "done", 0, RunOutcome.Succeeded)]
    // Held items alone are the classify stage's warning, not the run's: the run succeeded.
    [InlineData("done", "done_with_warnings", 0, RunOutcome.Succeeded)]
    // AC2: a source failed.
    [InlineData("done_with_warnings", "done", 2, RunOutcome.CompletedWithIssues)]
    [InlineData("done_with_warnings", "done_with_warnings", 1, RunOutcome.CompletedWithIssues)]
    public void Given_finished_stages_When_the_run_finishes_Then_its_outcome_follows(string fetch, string classify, int failed, RunOutcome outcome)
    {
        var run = Run.Start(RunWorker.Collection, RunTrigger.Schedule, Now);
        run.RecordStage(PipelineStage.Fetch, Status(fetch), 1, new Dictionary<string, int>());
        run.RecordStage(PipelineStage.Classify, Status(classify), 1, new Dictionary<string, int>());

        run.Finish(new RunCounts { SourcesFailed = failed }, Now.AddMinutes(1));

        Assert.Equal(outcome, run.Outcome);
    }

    [Fact]
    public void Given_a_stage_fails_When_the_run_fails_there_Then_later_stages_are_not_run_and_the_outcome_is_failed()
    {
        var run = Run.Start(RunWorker.Collection, RunTrigger.Schedule, Now);
        run.RecordStage(PipelineStage.Fetch, StageStatus.Done, 10, new Dictionary<string, int>());
        // Items stream from stage to stage, so a later stage may already be running.
        run.RecordStage(PipelineStage.Publish, StageStatus.Running, 0, new Dictionary<string, int> { ["published"] = 3 });

        run.FailStage(PipelineStage.Store, "The store stage could not save the run's records.", Now.AddMinutes(2));

        Assert.Equal(RunOutcome.Failed, run.Outcome);
        Assert.Equal(Now.AddMinutes(2), run.FinishedAt);
        Assert.Equal(
            [StageStatus.Done, StageStatus.NotRun, StageStatus.NotRun, StageStatus.NotRun, StageStatus.Failed, StageStatus.NotRun],
            run.Stages.OrderBy(stage => stage.Stage).Select(stage => stage.Status));
        Assert.Equal("The store stage could not save the run's records.", run.Stages.Single(stage => stage.Stage == PipelineStage.Store).Reason);
    }

    [Fact]
    public void Given_a_run_When_it_fails_outright_Then_it_keeps_a_generic_reason_and_the_correlation_id()
    {
        var run = Run.Start(RunWorker.Retention, RunTrigger.Schedule, Now);

        run.Fail("The run stopped unexpectedly.", "4bf92f3577b34da6a3ce929d0e0e4736", Now.AddSeconds(3));

        Assert.Equal(RunOutcome.Failed, run.Outcome);
        Assert.Equal("The run stopped unexpectedly.", run.FailureReason);
        Assert.Equal("4bf92f3577b34da6a3ce929d0e0e4736", run.CorrelationId);
        Assert.Equal(3_000, run.DurationMs);
    }

    [Fact]
    public void Given_stages_still_running_When_the_run_fails_outright_Then_they_are_not_run_and_finished_ones_keep_their_result()
    {
        var run = Run.Start(RunWorker.Collection, RunTrigger.Schedule, Now);
        run.RecordStage(PipelineStage.Fetch, StageStatus.DoneWithWarnings, 10, new Dictionary<string, int> { ["sources_ok"] = 3, ["sources_failed"] = 1 });
        run.RecordStage(PipelineStage.Parse, StageStatus.Done, 4, new Dictionary<string, int> { ["items"] = 9 });
        run.RecordStage(PipelineStage.Classify, StageStatus.Running, 2, new Dictionary<string, int> { ["relevant"] = 1 });
        run.RecordStage(PipelineStage.Store, StageStatus.Running, 0, new Dictionary<string, int>());

        run.Fail("The run stopped unexpectedly.", null, Now.AddSeconds(3));

        Assert.Equal(
            [StageStatus.DoneWithWarnings, StageStatus.Done, StageStatus.NotRun, StageStatus.NotRun, StageStatus.NotRun, StageStatus.NotRun],
            run.Stages.OrderBy(stage => stage.Stage).Select(stage => stage.Status));
        // A stage not run has no time and no counts; the finished ones keep theirs.
        var classify = run.Stages.Single(stage => stage.Stage == PipelineStage.Classify);
        Assert.Equal((0L, 0, null), (classify.DurationMs, classify.Counts.Count, classify.Reason));
        Assert.Equal(9, run.Stages.Single(stage => stage.Stage == PipelineStage.Parse).Counts["items"]);
        // No stage failed: the run failed outside any stage (the alert says "before it finished").
        Assert.DoesNotContain(run.Stages, stage => stage.Status == StageStatus.Failed);
    }

    [Theory]
    // A run: each source that finishes is counted ok or failed as it finishes (L2-058 AC1).
    [InlineData(false, true, 1, 0)]
    [InlineData(false, false, 0, 1)]
    // A retry over the run's 2 failed sources (62 ok before it) keeps the counts it started from
    // until it merges its own (L2-008 AC3).
    [InlineData(true, true, 62, 2)]
    [InlineData(true, false, 62, 2)]
    public void Given_a_source_finishes_When_it_is_checked_Then_sources_ok_and_failed_count_it(bool retry, bool succeeded, int ok, int failed)
    {
        var run = Run.Start(RunWorker.Collection, RunTrigger.Schedule, Now);
        if (retry)
        {
            run.Finish(new RunCounts { SourcesOk = 62, SourcesFailed = 2 }, Now.AddMinutes(4));
            run.RequestRetry(2);
        }

        run.BeginExecution(retry ? 2 : 1);

        run.SourceChecked(succeeded);

        Assert.Equal((1, ok, failed), (run.SourcesChecked, run.Counts.SourcesOk, run.Counts.SourcesFailed));
    }

    [Theory]
    [InlineData("stage")]
    [InlineData("outright")]
    public void Given_sources_were_counted_When_the_run_fails_Then_it_counts_no_source_ok_or_failed(string how)
    {
        var run = Run.Start(RunWorker.Collection, RunTrigger.Schedule, Now);
        run.BeginExecution(2);
        run.SourceChecked(succeeded: true);
        run.SourceChecked(succeeded: false);

        if (how == "stage")
        {
            run.FailStage(PipelineStage.Store, "The records of this run could not be saved.", Now.AddMinutes(1));
        }
        else
        {
            run.Fail("The run stopped unexpectedly.", null, Now.AddMinutes(1));
        }

        Assert.Equal((2, 0, 0), (run.SourcesChecked, run.Counts.SourcesOk, run.Counts.SourcesFailed));
    }

    private static StageStatus Status(string word) => word switch
    {
        "done" => StageStatus.Done,
        "done_with_warnings" => StageStatus.DoneWithWarnings,
        _ => throw new ArgumentOutOfRangeException(nameof(word)),
    };
}
