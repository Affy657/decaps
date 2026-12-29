using AwesomeAssertions;
using Decaps.Api.Friends;
using Decaps.Domain.Beers;
using Decaps.Domain.Reviews;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Api.IntegrationTests;

public sealed class CompletedByTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private readonly string _lucasName = $"Lucas{Guid.CreateVersion7().ToString("N")[^8..]}";
    private readonly string _emmaName = $"Emma{Guid.CreateVersion7().ToString("N")[^8..]}";
    private HttpClient _lucas = new();
    private HttpClient _emma = new();
    private HttpClient _admin = new();
    private BeerId _beer;

    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync()
    {
        _lucas = await api.CreateMemberClientAsync(name: _lucasName);
        _emma = await api.CreateMemberClientAsync(name: _emmaName);
        _admin = await api.CreateAdminClientAsync();
        _beer = await api.AddBeerAsync();
    }

    public ValueTask DisposeAsync()
    {
        _lucas.Dispose();
        _emma.Dispose();
        _admin.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Names_once_each_member_whose_fact_is_accepted()
    {
        await CompleteAsync(_lucas, BeerField.AlcoholByVolume, "6.5");
        await CompleteAsync(_emma, BeerField.Style, "ipa");
        await CompleteAsync(_lucas, BeerField.Color, "red");

        (await ReadHelpersAsync(_emma)).Should().Equal(_lucasName, _emmaName);
    }

    [Fact]
    public async Task Names_nobody_before_the_admin_accepts()
    {
        await _lucas.SuggestAsync(_beer, BeerField.AlcoholByVolume, "6.5");

        (await ReadHelpersAsync(_lucas)).Should().BeEmpty();
    }

    [Fact]
    public async Task Forgets_a_member_whose_fact_was_replaced()
    {
        await CompleteAsync(_lucas, BeerField.AlcoholByVolume, "6.5");
        await CompleteAsync(_emma, BeerField.AlcoholByVolume, "7");

        (await ReadHelpersAsync(_lucas)).Should().Equal(_emmaName);
    }

    [Fact]
    public async Task Names_the_member_whose_photo_led_to_the_one_of_the_catalog()
    {
        var addition = await api.AddAdditionAsync(_beer);
        await api.InDatabaseAsync(context => context.Database.ExecuteSqlAsync(
            $"""
            UPDATE additions SET is_photo = true, status = 'Approved', decided_at = now(),
                member_id = (SELECT id FROM members WHERE username = {_lucasName})
            WHERE id = {addition.Value}
            """,
            Cancelled));
        await api.PhotographAsync(_beer, BeerFormat.Bottle33);
        (await ReadHelpersAsync(_emma)).Should().BeEmpty();

        await api.PhotographAsync(_beer, BeerFormat.Can50);

        (await ReadHelpersAsync(_emma)).Should().Equal(_lucasName);
    }

    [Fact]
    public async Task Hides_a_suspended_member()
    {
        await CompleteAsync(_lucas, BeerField.AlcoholByVolume, "6.5");

        await api.SuspendAsync(_lucasName);

        (await ReadHelpersAsync(_emma)).Should().BeEmpty();
    }

    [Fact]
    public async Task Hides_two_members_from_each_other_once_one_blocked_the_other()
    {
        await CompleteAsync(_lucas, BeerField.AlcoholByVolume, "6.5");
        await CompleteAsync(_emma, BeerField.Style, "ipa");

        using var blocked = await _lucas.PutAsync(
            new Uri($"/me/blocked-members/{_emmaName}", UriKind.Relative),
            content: null,
            Cancelled);
        blocked.EnsureSuccessStatusCode();

        (await ReadHelpersAsync(_emma)).Should().Equal(_emmaName);
        (await ReadHelpersAsync(_lucas)).Should().Equal(_lucasName);
    }

    private async Task<IReadOnlyList<string>> ReadHelpersAsync(HttpClient reader) =>
        (await reader.ReadAsync<BeerResponse>($"/api/beers/{_beer.Value}")).CompletedBy;

    private async Task CompleteAsync(HttpClient member, BeerField field, string value)
    {
        await member.SuggestAsync(_beer, field, value);
        await _admin.ApproveChangeAsync(_beer);
    }
}
