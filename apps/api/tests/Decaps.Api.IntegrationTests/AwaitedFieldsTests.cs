using AwesomeAssertions;
using Decaps.Api.Collections;
using Decaps.Domain.Beers;
using Decaps.Domain.Reviews;

namespace Decaps.Api.IntegrationTests;

public sealed class AwaitedFieldsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    private readonly string _lucasName = $"Lucas{Guid.CreateVersion7().ToString("N")[^8..]}";
    private HttpClient _lucas = new();
    private HttpClient _emma = new();
    private HttpClient _admin = new();
    private BeerId _beer;
    private Gtin _code;

    public async ValueTask InitializeAsync()
    {
        _lucas = await api.CreateMemberClientAsync(name: _lucasName);
        _emma = await api.CreateMemberClientAsync();
        _admin = await api.CreateAdminClientAsync();
        _beer = await api.AddBeerAsync();
        _code = await api.AddCodeAsync(_beer);
    }

    public ValueTask DisposeAsync()
    {
        _lucas.Dispose();
        _emma.Dispose();
        _admin.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Says_what_the_page_lacks_as_soon_as_the_beer_is_added()
    {
        (await _lucas.CollectAsync(_code)).Beer.AwaitedFields
            .Should().BeEquivalentTo([BeerField.Style, BeerField.AlcoholByVolume]);
        (await ReadFieldsAsync(_lucas)).Should().BeEquivalentTo([BeerField.Style, BeerField.AlcoholByVolume]);
    }

    [Fact]
    public async Task Asks_nobody_for_what_a_member_already_sent()
    {
        await _lucas.CollectAsync(_code);
        await _emma.CollectAsync(_code);

        await _lucas.SuggestAsync(_beer, BeerField.AlcoholByVolume, "6.5");

        (await ReadFieldsAsync(_lucas)).Should().Equal(BeerField.Style);
        (await ReadFieldsAsync(_emma)).Should().Equal(BeerField.Style);

        await _lucas.SuggestAsync(_beer, BeerField.Style, "ipa");

        (await ReadFieldsAsync(_lucas)).Should().BeEmpty();
        (await ReadFieldsAsync(_emma)).Should().BeEmpty();
    }

    [Fact]
    public async Task Asks_again_for_what_the_admin_rejects_and_never_for_what_they_accept()
    {
        await _lucas.CollectAsync(_code);
        await _lucas.SuggestAsync(_beer, BeerField.AlcoholByVolume, "65");
        await _admin.RejectChangeAsync(_beer);

        (await ReadFieldsAsync(_lucas)).Should().BeEquivalentTo([BeerField.Style, BeerField.AlcoholByVolume]);

        await _lucas.SuggestAsync(_beer, BeerField.AlcoholByVolume, "6.5");
        await _admin.ApproveChangeAsync(_beer);

        (await ReadFieldsAsync(_lucas)).Should().Equal(BeerField.Style);
    }

    [Fact]
    public async Task Asks_nothing_of_a_member_whose_additions_are_blocked()
    {
        await _lucas.CollectAsync(_code);
        using var blocked = await _admin.PutAsync(
            new Uri($"/admin/members/{_lucasName}/addition-block", UriKind.Relative),
            content: null,
            Cancelled);
        blocked.EnsureSuccessStatusCode();

        (await ReadFieldsAsync(_lucas)).Should().BeEmpty();
    }

    private async Task<IReadOnlyList<BeerField>> ReadFieldsAsync(HttpClient member) =>
        (await member.ReadAsync<CollectionResponse>("/me/collection")).Beers.Single(beer => beer.Id == _beer.Value).AwaitedFields;
}
