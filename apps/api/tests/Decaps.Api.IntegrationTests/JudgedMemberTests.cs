using System.Net;
using Decaps.Api.Members;
using Decaps.Domain.Beers;
using Decaps.Tests;

namespace Decaps.Api.IntegrationTests;

public abstract class JudgedMemberTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    protected PostgresApiFixture Api => api;

    protected HttpClient Admin { get; private set; } = new();

    protected HttpClient Lucas { get; private set; } = new();

    protected string NameOfLucas { get; private set; } = string.Empty;

    public async ValueTask InitializeAsync()
    {
        Admin = await api.CreateAdminClientAsync();
        Lucas = await api.CreateMemberClientAsync();
        NameOfLucas = (await ReadProfileAsync()).Username;
    }

    public ValueTask DisposeAsync()
    {
        Admin.Dispose();
        Lucas.Dispose();
        GC.SuppressFinalize(this);
        return ValueTask.CompletedTask;
    }

    protected Task<ProfileResponse> ReadProfileAsync() => Lucas.ReadAsync<ProfileResponse>("/me");

    protected async Task<HttpStatusCode> AddAsync(string? name, BeerId? beer = null, Gtin? code = null)
    {
        using var content = SampleForms.ContentOf(
            SampleForms.Addition(Guid.CreateVersion7(), (code ?? SampleCodes.Next()).Value, name, beer?.Value));
        using var response = await Lucas.PostAsync(
            new Uri("/codes", UriKind.Relative),
            content,
            TestContext.Current.CancellationToken);
        return response.StatusCode;
    }
}
