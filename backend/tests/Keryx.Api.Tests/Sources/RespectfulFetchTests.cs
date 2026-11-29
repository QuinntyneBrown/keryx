using System.Collections.Concurrent;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Keryx.Api.Tests.Fakes;
using Keryx.Api.Tests.Session;
using Keryx.Application.Sources;
using Keryx.Infrastructure.Sources;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace Keryx.Api.Tests.Sources;

// Acceptance Test
// Traces to: L2-002, L2-021, L2-022, L2-023, L2-024
// Description: The real source fetcher, behind the test-fetch endpoint, is a good and safe citizen.
public sealed class RespectfulFetchTests(RespectfulFetchTests.Factory factory) : IClassFixture<RespectfulFetchTests.Factory>
{
    private static readonly TimeSpan Within = TimeSpan.FromSeconds(10);

    private const string Feed = """
        <rss version="2.0"><channel>
          <item><title>Church fitness night</title><link>https://lifepointfit.ca/e/1</link><description>Toronto</description></item>
        </channel></rss>
        """;

    // L2-021: robots.txt is read first, and the client says who it is.
    [Fact]
    public async Task Given_robots_allows_the_path_When_a_feed_is_tested_Then_it_is_fetched_with_a_user_agent_naming_Keryx()
    {
        factory.Web.Text("https://allowed.example/robots.txt", "User-agent: *\nDisallow: /private/", "text/plain");
        factory.Web.Text("https://allowed.example/feed", Feed, "application/rss+xml");

        var body = await TestAsync("rss", "https://allowed.example/feed");

        Assert.True(body.GetProperty("reachable").GetBoolean());
        Assert.Equal(1, body.GetProperty("items_found").GetInt32());
        var fetch = Assert.Single(factory.Web.Requests, request => request.RequestUri!.AbsoluteUri == "https://allowed.example/feed");
        var agent = fetch.Headers.UserAgent.ToString();
        Assert.StartsWith("Keryx/", agent, StringComparison.Ordinal);
        Assert.Contains("+https://keryx.example/about-our-collector", agent, StringComparison.Ordinal);
    }

    [Theory]
    [InlineData("User-agent: *\nDisallow: /feed")]
    [InlineData("User-agent: Keryx\nDisallow: /\n\nUser-agent: *\nAllow: /")]
    public async Task Given_robots_disallows_the_path_When_it_is_tested_Then_it_is_blocked_by_robots_and_the_path_is_never_requested(string robots)
    {
        var host = $"blocked{Math.Abs(robots.GetHashCode(StringComparison.Ordinal))}.example";
        factory.Web.Text($"https://{host}/robots.txt", robots, "text/plain");
        factory.Web.Text($"https://{host}/feed", Feed, "application/rss+xml");

        var body = await TestAsync("rss", $"https://{host}/feed");

        Assert.Equal("blocked_by_robots", body.GetProperty("reason").GetString());
        Assert.DoesNotContain(factory.Web.Requests, request => request.RequestUri!.AbsoluteUri == $"https://{host}/feed");
    }

    // L2-021 AC6: the longest matching rule wins and Allow wins a tie (RFC 9309), with * as a
    // wildcard; a site that disallows everything but its calendars, as ChurchSuite's does.
    [Theory]
    [InlineData("/ical/embed.ics", true)]
    [InlineData("/ical/embed.ics?category=7", true)]
    [InlineData("/ical/", false)]
    [InlineData("/events", false)]
    [InlineData("/", false)]
    public async Task Given_robots_that_disallow_all_but_allow_calendars_When_a_path_is_tested_Then_only_a_calendar_is_fetched(string path, bool fetched)
    {
        var host = $"churchsuite{Math.Abs(path.GetHashCode(StringComparison.Ordinal))}.example";
        factory.Web.Text($"https://{host}/robots.txt", "User-agent: *\nDisallow: /\nAllow: /ical/*.ics*\n", "text/plain");
        factory.Web.Text($"https://{host}{path}", Calendar, "text/calendar");

        var body = await TestAsync("ical", $"https://{host}{path}");

        Assert.Equal(fetched, body.GetProperty("reachable").GetBoolean());
        Assert.Equal(fetched ? JsonValueKind.Null : JsonValueKind.String, body.GetProperty("reason").ValueKind);
        if (!fetched)
        {
            Assert.Equal("blocked_by_robots", body.GetProperty("reason").GetString());
        }

        Assert.Equal(fetched, factory.Web.Requests.Any(request => request.RequestUri!.AbsoluteUri == $"https://{host}{path}"));
    }

    [Fact]
    public async Task Given_a_404_When_it_is_tested_Then_it_is_not_found()
    {
        var body = await TestAsync("rss", "https://missing.example/feed");

        Assert.Equal("not_found", body.GetProperty("reason").GetString());
    }

    // L2-024: a redirect to a non-public host is refused before anything is sent to it.
    [Fact]
    public async Task Given_a_redirect_to_a_private_host_When_it_is_tested_Then_it_is_unsafe_address_and_that_host_is_never_requested()
    {
        factory.Hosts.Answer("internal.redirect.example", "10.20.30.40");
        factory.Web.On("https://redirect.example/feed", () => Redirect("https://internal.redirect.example/admin"));

        var body = await TestAsync("rss", "https://redirect.example/feed");

        Assert.Equal("unsafe_address", body.GetProperty("reason").GetString());
        Assert.DoesNotContain(factory.Web.Requests, request => request.RequestUri!.Host == "internal.redirect.example");
    }

    [Fact]
    public async Task Given_a_redirect_from_https_to_http_When_it_is_tested_Then_it_is_refused_and_not_followed()
    {
        factory.Web.On("https://downgrade.example/feed", () => Redirect("http://downgrade.example/feed"));

        var body = await TestAsync("rss", "https://downgrade.example/feed");

        Assert.Equal("refused", body.GetProperty("reason").GetString());
        Assert.DoesNotContain(factory.Web.Requests, request => request.RequestUri!.Scheme == "http");
    }

    [Fact]
    public async Task Given_a_chain_of_redirects_When_it_is_followed_Then_five_are_followed_and_a_sixth_is_refused()
    {
        for (var hop = 0; hop < 6; hop++)
        {
            var next = hop + 1;
            factory.Web.On($"https://chain.example/{hop}", () => Redirect($"https://chain.example/{next}"));
        }

        factory.Web.Text("https://chain.example/6", Feed, "application/rss+xml");
        factory.Web.Text("https://chain.example/5b", Feed, "application/rss+xml");
        factory.Web.On("https://short.example/0", () => Redirect("https://short.example/1"));
        factory.Web.Text("https://short.example/1", Feed, "application/rss+xml");

        var tooLong = await TestAsync("rss", "https://chain.example/0");
        var shortChain = await TestAsync("rss", "https://short.example/0");

        Assert.Equal("refused", tooLong.GetProperty("reason").GetString());
        Assert.DoesNotContain(factory.Web.Requests, request => request.RequestUri!.AbsoluteUri == "https://chain.example/6");
        Assert.True(shortChain.GetProperty("reachable").GetBoolean());
    }

    // L2-023: content of a type the kind does not expect, or too large, is not parsed.
    [Fact]
    public async Task Given_content_of_the_wrong_type_When_it_is_tested_Then_it_is_invalid_content()
    {
        factory.Web.Text("https://image.example/feed", Feed, "image/png");

        var body = await TestAsync("rss", "https://image.example/feed");

        Assert.Equal("invalid_content", body.GetProperty("reason").GetString());
    }

    // L2-099 AC8, L2-023 AC2: a calendar is read as text/calendar, and only as that.
    private const string Calendar = "BEGIN:VCALENDAR\r\nVERSION:2.0\r\n" +
        "BEGIN:VEVENT\r\nDTSTART;TZID=America/Toronto:20261205T083000\r\nSUMMARY:Church fitness night\r\nDESCRIPTION:Toronto\r\nURL:https://littletrinity.example/e/1\r\nEND:VEVENT\r\n" +
        "BEGIN:VEVENT\r\nDTSTART:20261212T150000Z\r\nSUMMARY:Council budget\r\nDESCRIPTION:Toronto\r\nURL:https://littletrinity.example/e/2\r\nEND:VEVENT\r\n" +
        "BEGIN:VEVENT\r\nDTSTART:20261101T150000Z\r\nSUMMARY:Faith and running club\r\nURL:https://littletrinity.example/e/0\r\nEND:VEVENT\r\n" +
        "END:VCALENDAR\r\n";

    [Fact]
    public async Task Given_a_calendar_answered_as_text_calendar_When_it_is_tested_as_ical_Then_it_reports_its_upcoming_events()
    {
        factory.Web.Text("https://calendar.example/events/?ical=1", Calendar, "text/calendar");

        var body = await TestAsync("ical", "https://calendar.example/events/?ical=1");

        Assert.True(body.GetProperty("reachable").GetBoolean());
        Assert.Equal((2, 1), (body.GetProperty("items_found").GetInt32(), body.GetProperty("items_relevant").GetInt32()));
    }

    // L2-099 AC3: a calendar is unfolded as octets before it is decoded, so a fold inside a UTF-8
    // character (C2 | CRLF SP | A0, as ChurchSuite writes a no-break space) keeps it whole.
    [Fact]
    public async Task Given_a_calendar_folded_inside_a_character_When_it_is_fetched_Then_the_character_arrives_whole()
    {
        byte[] body =
        [
            .. "BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nLOCATION:Sports"u8,
            0xC2, (byte)'\r', (byte)'\n', (byte)' ', 0xA0,
            .. "hall\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n"u8,
        ];
        factory.Web.On("https://folded.example/ical/embed.ics", () => new HttpResponseMessage(HttpStatusCode.OK)
        {
            Content = new ByteArrayContent(body) { Headers = { ContentType = new MediaTypeHeaderValue("text/calendar") { CharSet = "utf-8" } } },
        });

        // robots.txt is fetched first, so the calendar waits out the host's spacing on the fake clock.
        var result = await SpacedAsync(factory.Services.GetRequiredService<ISourceFetcher>()
            .FetchAsync(new SourceFetchRequest(Keryx.Domain.Sources.SourceKind.Ical, new Uri("https://folded.example/ical/embed.ics"), TimeSpan.FromSeconds(30)), TestContext.Current.CancellationToken));

        Assert.True(result.Succeeded);
        Assert.Contains("LOCATION:Sports\u00A0hall", result.Content, StringComparison.Ordinal);
        Assert.DoesNotContain("\uFFFD", result.Content, StringComparison.Ordinal);
    }

    [Theory]
    [InlineData("ical", "application/rss+xml")]
    [InlineData("ical", "text/plain")]
    [InlineData("rss", "text/calendar")]
    public async Task Given_a_type_the_kind_does_not_expect_When_it_is_tested_Then_it_is_invalid_content(string kind, string type)
    {
        var address = $"https://mismatch{Math.Abs((kind + type).GetHashCode(StringComparison.Ordinal))}.example/events";
        factory.Web.Text(address, kind == "ical" ? Calendar : Feed, type);

        var body = await TestAsync(kind, address);

        Assert.Equal("invalid_content", body.GetProperty("reason").GetString());
    }

    [Fact]
    public async Task Given_content_over_5_MB_When_it_is_tested_Then_it_is_invalid_content()
    {
        var huge = "<rss version=\"2.0\"><channel>" + new string(' ', 5 * 1024 * 1024) + "</channel></rss>";
        factory.Web.Text("https://huge.example/feed", huge, "application/rss+xml");

        var body = await TestAsync("rss", "https://huge.example/feed");

        Assert.Equal("invalid_content", body.GetProperty("reason").GetString());
    }

    // L2-080 AC4: a page that asks not to be indexed yields nothing, and its body is not read.
    [Theory]
    [InlineData("noindex")]
    [InlineData("noarchive, NoIndex")]
    [InlineData("none")]
    [InlineData("Keryx: noindex")]
    public async Task Given_a_response_with_X_Robots_Tag_noindex_When_it_is_fetched_Then_it_is_marked_noindex_with_no_content(string tag)
    {
        var address = $"https://noindex{Math.Abs(tag.GetHashCode(StringComparison.Ordinal))}.example/feed";
        factory.Web.On(address, () => new HttpResponseMessage(HttpStatusCode.OK)
        {
            Content = new StringContent(Feed, new MediaTypeHeaderValue("application/rss+xml")),
            Headers = { { "X-Robots-Tag", tag } },
        });

        var result = await SpacedAsync(factory.Services.GetRequiredService<ISourceFetcher>()
            .FetchAsync(new SourceFetchRequest(Keryx.Domain.Sources.SourceKind.Rss, new Uri(address), TimeSpan.FromSeconds(30)), TestContext.Current.CancellationToken));

        Assert.True(result.Succeeded);
        Assert.True(result.NoIndex);
        Assert.Equal(string.Empty, result.Content);
    }

    // L2-002 AC5: a source that asks not to be indexed answered, without an error, so the test
    // says it is reachable and found nothing Keryx may read (L2-080 AC4), not invalid_content.
    [Theory]
    [InlineData("rss", "application/rss+xml")]
    [InlineData("ical", "text/calendar")]
    public async Task Given_a_source_that_asks_not_to_be_indexed_When_it_is_tested_Then_it_is_reachable_with_nothing_found(string kind, string type)
    {
        var address = $"https://noindex-test-{kind}.example/feed";
        factory.Web.On(address, () => new HttpResponseMessage(HttpStatusCode.OK)
        {
            Content = new StringContent(kind == "ical" ? Calendar : Feed, new MediaTypeHeaderValue(type)),
            Headers = { { "X-Robots-Tag", "noindex, nofollow" } },
        });

        var body = await TestAsync(kind, address);

        Assert.True(body.GetProperty("reachable").GetBoolean());
        Assert.Equal(JsonValueKind.Null, body.GetProperty("reason").ValueKind);
        Assert.Equal((0, 0), (body.GetProperty("items_found").GetInt32(), body.GetProperty("items_relevant").GetInt32()));
    }

    [Theory]
    [InlineData("noarchive")]
    [InlineData("otherbot: noindex")]
    public async Task Given_a_response_with_another_X_Robots_Tag_When_it_is_fetched_Then_it_is_read(string tag)
    {
        var address = $"https://indexable{Math.Abs(tag.GetHashCode(StringComparison.Ordinal))}.example/feed";
        factory.Web.On(address, () => new HttpResponseMessage(HttpStatusCode.OK)
        {
            Content = new StringContent(Feed, new MediaTypeHeaderValue("application/rss+xml")),
            Headers = { { "X-Robots-Tag", tag } },
        });

        var result = await SpacedAsync(factory.Services.GetRequiredService<ISourceFetcher>()
            .FetchAsync(new SourceFetchRequest(Keryx.Domain.Sources.SourceKind.Rss, new Uri(address), TimeSpan.FromSeconds(30)), TestContext.Current.CancellationToken));

        Assert.False(result.NoIndex);
        Assert.Contains("Church fitness night", result.Content, StringComparison.Ordinal);
    }

    // L2-022: every attempt has a timeout; three attempts at most.
    [Fact]
    public async Task Given_a_source_that_never_answers_When_it_is_tested_Then_three_attempts_time_out_and_the_reason_is_timeout()
    {
        factory.Web.On("https://slow.example/feed", async (_, cancellationToken) =>
        {
            await Task.Delay(Timeout.InfiniteTimeSpan, cancellationToken);
            return new HttpResponseMessage(HttpStatusCode.OK);
        });
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);

        var response = client.PostAsJsonAsync(new Uri("/admin/v1/sources/test", UriKind.Relative), new { kind = "rss", address = "https://slow.example/feed" }, TestContext.Current.CancellationToken);
        await StepPastSpacingAsync();
        for (var attempt = 1; attempt <= 3; attempt++)
        {
            await factory.Web.NextAsync("https://slow.example/feed", Within);
            await factory.Time.TimerAsync(TimeSpan.FromSeconds(30), Within);
            factory.Time.Advance(TimeSpan.FromSeconds(30));
            if (attempt < 3)
            {
                // The back-off before the next attempt: 1 second, then 2.
                var backOff = TimeSpan.FromSeconds(attempt);
                await factory.Time.TimerAsync(backOff, Within);
                factory.Time.Advance(backOff);
            }
        }

        using var answered = await response.WaitAsync(Within, TestContext.Current.CancellationToken);
        var body = await answered.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal("timeout", body.GetProperty("reason").GetString());
        Assert.Equal(3, factory.Web.Requests.Count(request => request.RequestUri!.AbsoluteUri == "https://slow.example/feed"));
    }

    // L2-022 AC1: robots.txt is a request to the host too, so the feed waits a second after it.
    [Fact]
    public async Task Given_a_host_not_yet_fetched_When_a_feed_is_tested_Then_the_feed_is_requested_at_least_1_second_after_robots_txt()
    {
        var sent = new ConcurrentDictionary<string, DateTimeOffset>(StringComparer.Ordinal);
        factory.Web.On("https://spaced.example/robots.txt", () =>
        {
            sent["robots"] = factory.Time.GetUtcNow();
            return new HttpResponseMessage(HttpStatusCode.NotFound);
        });
        factory.Web.On("https://spaced.example/feed", () =>
        {
            sent["feed"] = factory.Time.GetUtcNow();
            return new HttpResponseMessage(HttpStatusCode.OK) { Content = new StringContent(Feed, System.Text.Encoding.UTF8, "application/rss+xml") };
        });
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);

        var response = client.PostAsJsonAsync(new Uri("/admin/v1/sources/test", UriKind.Relative), new { kind = "rss", address = "https://spaced.example/feed" }, TestContext.Current.CancellationToken);
        await factory.Web.NextAsync("https://spaced.example/robots.txt", Within);
        var spacing = await factory.Time.TimerAsync(TimeSpan.FromSeconds(1), Within);
        factory.Time.Advance(spacing);

        using var answered = await response.WaitAsync(Within, TestContext.Current.CancellationToken);
        var body = await answered.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.True(body.GetProperty("reachable").GetBoolean());
        Assert.True(sent["feed"] - sent["robots"] >= TimeSpan.FromSeconds(1), $"The feed was requested {sent["feed"] - sent["robots"]} after robots.txt.");
    }

    // L2-022 AC1: the second is counted from the end of the last exchange, so an answer that takes
    // time (a new connection's TCP and TLS set-up, a slow server) never eats into it.
    [Fact]
    public async Task Given_robots_txt_takes_half_a_second_to_answer_When_a_feed_is_tested_Then_the_feed_is_requested_at_least_1_second_after_that_answer()
    {
        var sent = new ConcurrentDictionary<string, DateTimeOffset>(StringComparer.Ordinal);
        factory.Web.On("https://slowrobots.example/robots.txt", async (_, cancellationToken) =>
        {
            await Task.Delay(TimeSpan.FromMilliseconds(500), factory.Time, cancellationToken);
            sent["robots answered"] = factory.Time.GetUtcNow();
            return new HttpResponseMessage(HttpStatusCode.NotFound);
        });
        factory.Web.On("https://slowrobots.example/feed", () =>
        {
            sent["feed"] = factory.Time.GetUtcNow();
            return new HttpResponseMessage(HttpStatusCode.OK) { Content = new StringContent(Feed, System.Text.Encoding.UTF8, "application/rss+xml") };
        });
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);

        var response = client.PostAsJsonAsync(new Uri("/admin/v1/sources/test", UriKind.Relative), new { kind = "rss", address = "https://slowrobots.example/feed" }, TestContext.Current.CancellationToken);
        await factory.Web.NextAsync("https://slowrobots.example/robots.txt", Within);
        factory.Time.Advance(await factory.Time.TimerAsync(TimeSpan.FromMilliseconds(500), Within));
        factory.Time.Advance(await factory.Time.TimerAsync(TimeSpan.FromSeconds(1), Within));

        using var answered = await response.WaitAsync(Within, TestContext.Current.CancellationToken);
        var body = await answered.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.True(body.GetProperty("reachable").GetBoolean());
        Assert.True(sent["feed"] - sent["robots answered"] >= TimeSpan.FromSeconds(1), $"The feed was requested {sent["feed"] - sent["robots answered"]} after robots.txt answered.");
    }

    [Fact]
    public async Task Given_a_feed_takes_half_a_second_to_answer_When_it_is_tested_again_Then_the_second_request_is_at_least_1_second_after_the_first_answer()
    {
        var sent = new ConcurrentQueue<(string Event, DateTimeOffset At)>();
        factory.Web.On("https://slowfeed.example/feed", async (_, cancellationToken) =>
        {
            sent.Enqueue(("requested", factory.Time.GetUtcNow()));
            await Task.Delay(TimeSpan.FromMilliseconds(500), factory.Time, cancellationToken);
            sent.Enqueue(("answered", factory.Time.GetUtcNow()));
            return new HttpResponseMessage(HttpStatusCode.OK) { Content = new StringContent(Feed, System.Text.Encoding.UTF8, "application/rss+xml") };
        });
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);

        var first = client.PostAsJsonAsync(new Uri("/admin/v1/sources/test", UriKind.Relative), new { kind = "rss", address = "https://slowfeed.example/feed" }, TestContext.Current.CancellationToken);
        await StepPastSpacingAsync();
        await factory.Web.NextAsync("https://slowfeed.example/feed", Within);
        factory.Time.Advance(await factory.Time.TimerAsync(TimeSpan.FromMilliseconds(500), Within));
        (await first.WaitAsync(Within, TestContext.Current.CancellationToken)).Dispose();

        var second = client.PostAsJsonAsync(new Uri("/admin/v1/sources/test", UriKind.Relative), new { kind = "rss", address = "https://slowfeed.example/feed" }, TestContext.Current.CancellationToken);
        factory.Time.Advance(await factory.Time.TimerAsync(TimeSpan.FromSeconds(1), Within));
        await factory.Web.NextAsync("https://slowfeed.example/feed", Within);
        factory.Time.Advance(await factory.Time.TimerAsync(TimeSpan.FromMilliseconds(500), Within));
        using var answered = await second.WaitAsync(Within, TestContext.Current.CancellationToken);

        var events = sent.ToArray();
        Assert.Equal(["requested", "answered", "requested", "answered"], events.Select(e => e.Event));
        Assert.True(events[2].At - events[1].At >= TimeSpan.FromSeconds(1), $"The second request went out {events[2].At - events[1].At} after the first answer.");
    }

    // L2-022: after 429 with Retry-After, the next attempt waits at least that long.
    [Fact]
    public async Task Given_429_with_retry_after_When_it_is_tested_Then_it_waits_that_long_and_tries_again()
    {
        var calls = 0;
        factory.Web.On("https://busy.example/feed", () => Interlocked.Increment(ref calls) == 1
            ? new HttpResponseMessage(HttpStatusCode.TooManyRequests) { Headers = { RetryAfter = new RetryConditionHeaderValue(TimeSpan.FromSeconds(7)) } }
            : new HttpResponseMessage(HttpStatusCode.OK) { Content = new StringContent(Feed, System.Text.Encoding.UTF8, "application/rss+xml") });
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);

        var response = client.PostAsJsonAsync(new Uri("/admin/v1/sources/test", UriKind.Relative), new { kind = "rss", address = "https://busy.example/feed" }, TestContext.Current.CancellationToken);
        await StepPastSpacingAsync();
        await factory.Web.NextAsync("https://busy.example/feed", Within);
        var waited = await factory.Time.TimerAsync(TimeSpan.FromSeconds(7), Within);
        factory.Time.Advance(waited);

        using var answered = await response.WaitAsync(Within, TestContext.Current.CancellationToken);
        var body = await answered.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal(TimeSpan.FromSeconds(7), waited);
        Assert.True(body.GetProperty("reachable").GetBoolean());
        Assert.Equal(2, calls);
    }

    /// <summary>
    /// The read of a host not yet fetched waits a second after its robots.txt (L2-022 AC1): wait
    /// for that timer and advance the clock past it.
    /// </summary>
    private async Task StepPastSpacingAsync()
    {
        var spacing = await factory.Time.TimerAsync(TimeSpan.FromSeconds(1), Within);
        factory.Time.Advance(spacing);
    }

    private async Task<T> SpacedAsync<T>(Task<T> fetch)
    {
        await StepPastSpacingAsync();
        return await fetch.WaitAsync(Within, TestContext.Current.CancellationToken);
    }

    private static HttpResponseMessage Redirect(string location) =>
        new(HttpStatusCode.Found) { Headers = { Location = new Uri(location) } };

    private async Task<JsonElement> TestAsync(string kind, string address)
    {
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        using var response = await SpacedAsync(client.PostAsJsonAsync(new Uri("/admin/v1/sources/test", UriKind.Relative), new { kind, address }, TestContext.Current.CancellationToken));
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
    }

    /// <summary>The API with the real source fetcher, whose sockets are replaced by <see cref="FakeWeb"/>.</summary>
    public sealed class Factory : ApiFactory
    {
        public FakeWeb Web { get; } = new();

        protected override void ConfigureServices(IServiceCollection services)
        {
            services.RemoveAll<ISourceFetcher>();
            services.AddSingleton<ISourceFetcher, HttpSourceFetcher>();
            services.RemoveAll<SourceSockets>();
            services.AddSingleton(new SourceSockets(Web));
        }

        protected override void Dispose(bool disposing)
        {
            if (disposing)
            {
                Web.Dispose();
            }

            base.Dispose(disposing);
        }
    }
}
