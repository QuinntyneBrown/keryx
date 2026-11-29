using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Keryx.Api.Tests.Session;

namespace Keryx.Api.Tests.Dashboards;

// Acceptance Test
// Traces to: L2-108 AC1, AC6; L2-112 AC3; ADR 0019
// Description: /openapi/admin-v1.json, read by staff only, describes the Dashboards operations
// journey 26 serves, each with its error codes as problems, and none of the /v1 contract; the
// v1 document still lists only /v1.
public sealed class AdminOpenApiDocumentTests
{
    private static readonly Uri Admin = new("/openapi/admin-v1.json", UriKind.Relative);

    [Fact]
    public async Task Given_a_staff_session_When_the_admin_document_is_read_Then_it_lists_the_dashboards_operations_and_no_v1_path()
    {
        var document = await DocumentAsync();

        var paths = document.GetProperty("paths").EnumerateObject().Select(path => path.Name).ToList();
        Assert.Contains("/admin/v1/dashboards", paths);
        Assert.Contains("/admin/v1/dashboards/{id}", paths);
        Assert.Contains("/admin/v1/dashboards/{id}/cards/{cardId}/data", paths);
        Assert.All(paths, path => Assert.StartsWith("/admin/v1/", path, StringComparison.Ordinal));
        Assert.Equal("Keryx admin API", document.GetProperty("info").GetProperty("title").GetString());
    }

    [Fact]
    public async Task Given_no_session_When_the_admin_document_is_read_Then_it_is_refused_unauthorized()
    {
        using var factory = new ApiFactory();
        using var client = factory.CreateClient();

        using var response = await client.GetAsync(Admin, TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Given_a_session_that_is_not_staff_When_the_admin_document_is_read_Then_it_is_refused_not_staff()
    {
        using var factory = new ApiFactory();
        using var client = await TestSession.OpenAsync(factory, "member-example");

        using var response = await client.GetAsync(Admin, TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    public static TheoryData<string, string, string[]> ErrorCodes => new()
    {
        { "/admin/v1/dashboards", "400", ["invalid_page"] },
        { "/admin/v1/dashboards", "401", ["session_expired"] },
        { "/admin/v1/dashboards", "403", ["not_staff"] },
        { "/admin/v1/dashboards/{id}", "404", ["dashboard_not_found"] },
        { "/admin/v1/dashboards/{id}", "401", ["session_expired"] },
        { "/admin/v1/dashboards/{id}", "403", ["not_staff"] },
        { "/admin/v1/dashboards/{id}/cards/{cardId}/data", "404", ["card_not_found", "dashboard_not_found"] },
        { "/admin/v1/dashboards/{id}/cards/{cardId}/data", "403", ["not_staff"] },
    };

    // The card changes of journey 28 (L2-103, L2-105, L2-108 AC4).
    public static TheoryData<string, string, string, string[]> ChangeErrorCodes => new()
    {
        { "/admin/v1/dashboards/{id}/cards", "post", "400", ["card_config_invalid", "card_type_unknown", "validation_failed"] },
        { "/admin/v1/dashboards/{id}/cards", "post", "404", ["dashboard_not_found"] },
        { "/admin/v1/dashboards/{id}/cards", "post", "409", ["card_limit"] },
        { "/admin/v1/dashboards/{id}/cards", "post", "412", ["dashboard_conflict"] },
        { "/admin/v1/dashboards/{id}/cards", "post", "413", ["request_too_large"] },
        { "/admin/v1/dashboards/{id}/cards", "post", "428", ["if_match_required"] },
        { "/admin/v1/dashboards/{id}/cards", "post", "403", ["not_staff"] },
        { "/admin/v1/dashboards/{id}/cards/{cardId}", "patch", "400", ["card_config_invalid", "validation_failed"] },
        { "/admin/v1/dashboards/{id}/cards/{cardId}", "patch", "404", ["card_not_found", "dashboard_not_found"] },
        { "/admin/v1/dashboards/{id}/cards/{cardId}", "patch", "412", ["dashboard_conflict"] },
        { "/admin/v1/dashboards/{id}/cards/{cardId}", "patch", "413", ["request_too_large"] },
        { "/admin/v1/dashboards/{id}/cards/{cardId}", "patch", "428", ["if_match_required"] },
        { "/admin/v1/dashboards/{id}/cards/{cardId}", "delete", "404", ["card_not_found", "dashboard_not_found"] },
        { "/admin/v1/dashboards/{id}/cards/{cardId}", "delete", "412", ["dashboard_conflict"] },
        { "/admin/v1/dashboards/{id}/cards/{cardId}", "delete", "428", ["if_match_required"] },
        { "/admin/v1/dashboards/{id}/layout", "put", "400", ["layout_invalid", "validation_failed"] },
        { "/admin/v1/dashboards/{id}/layout", "put", "404", ["dashboard_not_found"] },
        { "/admin/v1/dashboards/{id}/layout", "put", "412", ["dashboard_conflict"] },
        { "/admin/v1/dashboards/{id}/layout", "put", "413", ["request_too_large"] },
        { "/admin/v1/dashboards/{id}/layout", "put", "428", ["if_match_required"] },
        { "/admin/v1/dashboards/{id}/layout", "put", "403", ["not_staff"] },

        // The dashboard changes of journey 30 (L2-101).
        { "/admin/v1/dashboards", "post", "400", ["validation_failed"] },
        { "/admin/v1/dashboards", "post", "409", ["dashboard_limit", "dashboard_name_taken"] },
        { "/admin/v1/dashboards", "post", "413", ["request_too_large"] },
        { "/admin/v1/dashboards", "post", "403", ["not_staff"] },
        { "/admin/v1/dashboards/{id}", "patch", "400", ["validation_failed"] },
        { "/admin/v1/dashboards/{id}", "patch", "404", ["dashboard_not_found"] },
        { "/admin/v1/dashboards/{id}", "patch", "409", ["dashboard_name_taken"] },
        { "/admin/v1/dashboards/{id}", "patch", "412", ["dashboard_conflict"] },
        { "/admin/v1/dashboards/{id}", "patch", "413", ["request_too_large"] },
        { "/admin/v1/dashboards/{id}", "patch", "428", ["if_match_required"] },
        { "/admin/v1/dashboards/{id}/default", "post", "404", ["dashboard_not_found"] },
        { "/admin/v1/dashboards/{id}/default", "post", "403", ["not_staff"] },
        { "/admin/v1/dashboards/{id}", "delete", "404", ["dashboard_not_found"] },
        { "/admin/v1/dashboards/{id}", "delete", "409", ["last_dashboard"] },
    };

    [Theory]
    [MemberData(nameof(ErrorCodes))]
    public async Task Given_a_dashboards_operation_When_its_error_responses_are_read_Then_each_status_lists_its_codes_as_a_problem(string path, string status, string[] codes) =>
        await AssertCodesAsync(path, "get", status, codes);

    [Theory]
    [MemberData(nameof(ChangeErrorCodes))]
    public async Task Given_a_card_change_When_its_error_responses_are_read_Then_each_status_lists_its_codes_as_a_problem(string path, string method, string status, string[] codes) =>
        await AssertCodesAsync(path, method, status, codes);

    private static async Task AssertCodesAsync(string path, string method, string status, string[] codes)
    {
        var operation = (await DocumentAsync()).GetProperty("paths").GetProperty(path).GetProperty(method);

        var schema = operation.GetProperty("responses").GetProperty(status).GetProperty("content").GetProperty("application/problem+json").GetProperty("schema");

        Assert.Equal(codes, schema.GetProperty("properties").GetProperty("code").GetProperty("enum").EnumerateArray().Select(code => code.GetString()).Order(StringComparer.Ordinal));
    }

    [Fact]
    public async Task Given_every_card_type_has_data_When_the_card_data_operation_is_read_Then_it_documents_no_501()
    {
        var responses = (await DocumentAsync()).GetProperty("paths").GetProperty("/admin/v1/dashboards/{id}/cards/{cardId}/data")
            .GetProperty("get").GetProperty("responses");

        // card_type_unavailable went with the last type's reader (ADR 0021, Journey 31).
        Assert.False(responses.TryGetProperty("501", out _));
    }

    [Fact]
    public async Task Given_the_dashboards_operations_When_their_success_bodies_are_read_Then_each_names_its_fields_in_snake_case()
    {
        var document = await DocumentAsync();
        var schemas = document.GetProperty("components").GetProperty("schemas");

        string[] Fields(string path)
        {
            var reference = document.GetProperty("paths").GetProperty(path).GetProperty("get").GetProperty("responses").GetProperty("200")
                .GetProperty("content").GetProperty("application/json").GetProperty("schema").GetProperty("$ref").GetString()!;
            return [.. schemas.GetProperty(reference.Split('/')[^1]).GetProperty("properties").EnumerateObject().Select(p => p.Name).Order(StringComparer.Ordinal)];
        }

        Assert.Equal(["default_id", "items", "page", "page_size", "total"], Fields("/admin/v1/dashboards"));
        Assert.Equal(["cards", "id", "is_default", "name", "version"], Fields("/admin/v1/dashboards/{id}"));
    }

    // L2-112 AC3: every item a card lists documents the link to its source.
    [Theory]
    [InlineData("LiveFeedItemDto", new[] { "at", "key", "kind", "source_name", "title", "url" })]
    [InlineData("CardFailingSourceDto", new[] { "issue", "site_url", "source_id", "source_kind", "source_name" })]
    public async Task Given_the_card_data_When_an_item_schema_is_read_Then_it_documents_its_link(string schema, string[] fields)
    {
        var schemas = (await DocumentAsync()).GetProperty("components").GetProperty("schemas");

        Assert.Equal(fields, schemas.GetProperty(schema).GetProperty("properties").EnumerateObject().Select(p => p.Name).Order(StringComparer.Ordinal));
    }

    [Fact]
    public async Task Given_no_key_When_the_v1_document_is_read_Then_it_still_lists_no_admin_path()
    {
        using var factory = new ApiFactory();
        using var client = factory.CreateClient();

        var document = await client.GetFromJsonAsync<JsonElement>(new Uri("/openapi/v1.json", UriKind.Relative), TestContext.Current.CancellationToken);

        Assert.All(document.GetProperty("paths").EnumerateObject(), path => Assert.StartsWith("/v1/", path.Name, StringComparison.Ordinal));
    }

    private static async Task<JsonElement> DocumentAsync()
    {
        using var factory = new ApiFactory();
        using var client = await StaffClient.OpenAsync(factory);
        using var response = await client.GetAsync(Admin, TestContext.Current.CancellationToken);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
    }
}
