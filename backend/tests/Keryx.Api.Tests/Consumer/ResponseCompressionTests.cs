using System.IO.Compression;
using System.Net;
using System.Text.Json;
using Keryx.Api.Tests.Session;
using static Keryx.Api.Tests.Consumer.ConsumerApi;

namespace Keryx.Api.Tests.Consumer;

// Acceptance Test
// Traces to: L2-086 AC5
// Description: A consumer response body over 1 KB is compressed when the client accepts it, with
// Brotli preferred and gzip otherwise. Admin responses, which can carry a secret beside what a
// request reflects (BREACH), are never compressed.
public sealed class ResponseCompressionTests
{
    private static readonly DateTimeOffset Day = new(2026, 11, 26, 12, 0, 0, TimeSpan.Zero);
    private static readonly Uri Articles = new("/v1/articles", UriKind.Relative);

    [Theory]
    [InlineData("gzip, br", "br")]
    [InlineData("gzip", "gzip")]
    public async Task Given_a_v1_body_over_1_KB_When_the_client_accepts_compression_Then_it_is_compressed(string accepted, string encoding)
    {
        using var factory = new ApiFactory();
        using var client = await SeededAsync(factory);
        using var request = new HttpRequestMessage(HttpMethod.Get, Articles);
        request.Headers.TryAddWithoutValidation("Accept-Encoding", accepted);

        using var response = await client.SendAsync(request, TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal([encoding], response.Content.Headers.ContentEncoding);
        var body = await DecompressAsync(response, encoding);
        Assert.True(body.Length > 1024, $"The body was {body.Length} bytes; the case needs one over 1 KB.");
        Assert.Equal(5, JsonDocument.Parse(body).RootElement.GetProperty("data").GetArrayLength());
    }

    [Fact]
    public async Task Given_a_client_that_accepts_no_compression_When_it_reads_Then_the_body_is_sent_as_it_is()
    {
        using var factory = new ApiFactory();
        using var client = await SeededAsync(factory);

        using var response = await client.GetAsync(Articles, TestContext.Current.CancellationToken);

        Assert.Empty(response.Content.Headers.ContentEncoding);
        Assert.Equal(5, JsonDocument.Parse(await response.Content.ReadAsByteArrayAsync(TestContext.Current.CancellationToken)).RootElement.GetProperty("data").GetArrayLength());
    }

    [Fact]
    public async Task Given_an_admin_response_holding_a_secret_When_the_client_accepts_compression_Then_it_is_not_compressed()
    {
        using var factory = new ApiFactory();
        using var staff = await StaffClient.OpenAsync(factory);
        using var request = new HttpRequestMessage(HttpMethod.Get, new Uri("/admin/v1/auth/antiforgery", UriKind.Relative));
        request.Headers.TryAddWithoutValidation("Accept-Encoding", "gzip, br");

        using var response = await staff.SendAsync(request, TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Empty(response.Content.Headers.ContentEncoding);
    }

    private static async Task<byte[]> DecompressAsync(HttpResponseMessage response, string encoding)
    {
        var compressed = await response.Content.ReadAsStreamAsync(TestContext.Current.CancellationToken);
        await using Stream reader = encoding == "br"
            ? new BrotliStream(compressed, CompressionMode.Decompress)
            : new GZipStream(compressed, CompressionMode.Decompress);
        using var body = new MemoryStream();
        await reader.CopyToAsync(body, TestContext.Current.CancellationToken);
        return body.ToArray();
    }

    private static async Task<HttpClient> SeededAsync(ApiFactory factory)
    {
        await StaffClient.SeedAsync(factory);
        await CollectAsync(factory, "https://redeemedrun.ca/feed", "Redeemed Run Club", "toronto",
            Enumerable.Range(1, 5).Select(n => new Item(
                $"Running club meet {n}",
                $"https://redeemedrun.ca/n/{n}",
                Day.AddHours(-n),
                "A Saturday morning run for every pace, followed by coffee and prayer at the church hall.")).ToArray());
        return Client(factory, await KeyAsync(factory, "articles:read"));
    }
}
