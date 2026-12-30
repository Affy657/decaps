using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Additions;
using Decaps.Api.Members;
using Decaps.Api.Reviews;
using Decaps.Api.Strikes;
using Decaps.Application.Maintenance;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Decaps.Api.IntegrationTests;

public sealed class StrikeEndpointsTests(PostgresApiFixture api) : JudgedMemberTests(api)
{
    [Fact]
    public async Task Warns_a_member_of_a_strike_until_they_acknowledge_it()
    {
        (await ReadOwnAsync()).Should().BeEmpty();

        await GiveAsync(StrikeReason.OffensiveContent);

        var strike = (await ReadOwnAsync()).Should().ContainSingle().Subject;
        strike.Reason.Should().Be(StrikeReason.OffensiveContent);
        strike.BeerName.Should().BeNull();
        strike.Rank.Should().Be(1);
        strike.IsAcknowledged.Should().BeFalse();
        strike.AdditionsBlockedUntil.Should().BeNull();
        strike.ExpiresAt.Should().BeCloseTo(TimeProvider.System.GetUtcNow().AddMonths(6), TimeSpan.FromMinutes(1));

        (await AcknowledgeAsync(Lucas, strike.Id)).Should().Be(HttpStatusCode.NoContent);
        (await AcknowledgeAsync(Lucas, strike.Id)).Should().Be(HttpStatusCode.NoContent);

        (await ReadOwnAsync()).Should().ContainSingle().Which.IsAcknowledged.Should().BeTrue();
    }

    [Fact]
    public async Task Leaves_the_strike_of_a_member_to_that_member()
    {
        using var manon = await Api.CreateMemberClientAsync();
        var strike = await GiveAsync(StrikeReason.FakeBeer);

        (await AcknowledgeAsync(manon, strike)).Should().Be(HttpStatusCode.NotFound);

        (await ReadOwnAsync()).Should().ContainSingle().Which.IsAcknowledged.Should().BeFalse();
    }

    [Fact]
    public async Task Gives_a_strike_once_when_it_is_sent_twice()
    {
        var strike = Guid.CreateVersion7();

        await GiveAsync(StrikeReason.FakeBeer, strike);
        await GiveAsync(StrikeReason.FakeBeer, strike);

        (await ReadOwnAsync()).Should().ContainSingle();
    }

    [Fact]
    public async Task Blocks_the_additions_from_the_second_strike_until_it_is_taken_back()
    {
        await GiveAsync(StrikeReason.FakeBeer);
        (await ReadAdditionsAsync()).NextStrike.Should().Be(StrikeEffect.AdditionsBlocked);
        (await ReadProfileAsync()).AdditionsBlocked.Should().BeFalse();
        (await AddAsync("Canular Cerise")).Should().Be(HttpStatusCode.OK);

        var second = await GiveAsync(StrikeReason.FakeBeer);

        var inThirtyDays = TimeProvider.System.GetUtcNow().AddDays(30);
        var profile = await ReadProfileAsync();
        profile.AdditionsBlocked.Should().BeTrue();
        profile.AdditionsBlockedUntil.Should().BeCloseTo(inThirtyDays, TimeSpan.FromMinutes(1));
        (await ReadAdditionsAsync()).BlockedUntil.Should().BeCloseTo(inThirtyDays, TimeSpan.FromMinutes(1));
        var received = await ReadOwnAsync();
        received.Select(strike => strike.Rank).Should().Equal(1, 2);
        received.Select(strike => strike.AdditionsBlockedUntil).Should().Equal(null, profile.AdditionsBlockedUntil);
        (await AddAsync("Pipeau")).Should().Be(HttpStatusCode.Forbidden);

        (await SendAsync(HttpMethod.Delete, NameOfLucas, second)).Should().Be(HttpStatusCode.NoContent);

        (await ReadOwnAsync()).Should().ContainSingle();
        (await ReadProfileAsync()).AdditionsBlocked.Should().BeFalse();
        (await AddAsync("Pipeau")).Should().Be(HttpStatusCode.OK);
        (await SendAsync(HttpMethod.Delete, NameOfLucas, second)).Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Lets_the_additions_start_again_after_thirty_days()
    {
        await GiveAsync(StrikeReason.FakeBeer);
        await GiveAsync(StrikeReason.FakeBeer);

        await Api.InDatabaseAsync(context => context.Members.ExecuteUpdateAsync(
            change => change.SetProperty(member => member.AdditionsBlockedUntil, TimeProvider.System.GetUtcNow()),
            TestContext.Current.CancellationToken));

        (await AddAsync("Canular Cerise")).Should().Be(HttpStatusCode.OK);
        (await ReadProfileAsync()).AdditionsBlocked.Should().BeFalse();
        (await ReadProfileAsync()).AdditionsBlockedUntil.Should().BeNull();
        (await ReadAdditionsAsync()).BlockedUntil.Should().BeNull();
    }

    [Fact]
    public async Task Forgets_a_strike_after_six_months_and_erases_it_a_month_later()
    {
        var strike = await GiveAsync(StrikeReason.FakeBeer);

        await MoveBackAsync(TimeProvider.System.GetUtcNow().AddMonths(-6));

        (await ReadOwnAsync()).Should().BeEmpty();
        (await ReadAdditionsAsync()).Strikes.Should().BeEmpty();
        (await ReadAdditionsAsync()).NextStrike.Should().Be(StrikeEffect.Warning);
        await EraseAsync();
        (await IsStoredAsync(strike)).Should().BeTrue();

        await MoveBackAsync(TimeProvider.System.GetUtcNow().AddMonths(-7));
        await EraseAsync();

        (await IsStoredAsync(strike)).Should().BeFalse();
    }

    [Fact]
    public async Task Rejects_a_fake_beer_with_a_strike_that_names_it()
    {
        await AddAsync("Canular Cerise");
        var addition = await ReadAdditionToCheckAsync();

        (await RejectAsync(addition, StrikeReason.FakeBeer)).Should().Be(HttpStatusCode.NoContent);
        (await RejectAsync(addition, StrikeReason.FakeBeer)).Should().Be(HttpStatusCode.NoContent);

        var strike = (await ReadOwnAsync()).Should().ContainSingle().Subject;
        strike.Reason.Should().Be(StrikeReason.FakeBeer);
        strike.BeerName.Should().Be("Canular Cerise");
        var additions = await ReadAdditionsAsync();
        additions.RejectedCount.Should().Be(1);
        additions.Strikes.Should().ContainSingle().Which.BeerName.Should().Be("Canular Cerise");
    }

    [Fact]
    public async Task Names_the_beer_that_a_rejected_code_was_linked_to()
    {
        await AddAsync(name: null, PostgresApiFixture.Blonde);

        await RejectAsync(await ReadAdditionToCheckAsync(), StrikeReason.OffTopicPhoto);

        (await ReadOwnAsync()).Should().ContainSingle().Which.BeerName.Should().Be("La Factice Blonde");
    }

    [Fact]
    public async Task Rejects_an_honest_mistake_without_a_strike()
    {
        await AddAsync("Canular Cerise");

        (await RejectAsync(await ReadAdditionToCheckAsync(), strike: null)).Should().Be(HttpStatusCode.NoContent);

        (await ReadOwnAsync()).Should().BeEmpty();
    }

    [Fact]
    public async Task Rejects_a_false_change_with_a_strike_that_names_the_beer()
    {
        await SuggestAsync("Une insulte");
        var change = await ReadChangeToCheckAsync();

        (await RejectChangeAsync(change, StrikeReason.FalseInformation)).Should().Be(HttpStatusCode.NoContent);
        (await RejectChangeAsync(change, StrikeReason.FalseInformation)).Should().Be(HttpStatusCode.NoContent);

        var strike = (await ReadOwnAsync()).Should().ContainSingle().Subject;
        strike.Reason.Should().Be(StrikeReason.FalseInformation);
        strike.BeerName.Should().Be("La Factice Blonde");
    }

    [Fact]
    public async Task Rejects_an_honest_change_without_a_strike()
    {
        await SuggestAsync("La Factice Dorée");
        var change = await ReadChangeToCheckAsync();

        using var response = await Admin.PutAsync(
            RejectionOf(change),
            content: null,
            TestContext.Current.CancellationToken);

        response.StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await ReadOwnAsync()).Should().BeEmpty();
    }

    [Fact]
    public async Task Gives_no_strike_for_a_change_that_was_accepted()
    {
        var beer = await Api.AddBeerAsync();
        await SuggestAsync("Postiche", beer);
        var change = await ReadChangeToCheckAsync();
        using var approval = await Admin.PutAsJsonAsync(
            new Uri($"/admin/change-requests/{change}/approval", UriKind.Relative),
            new { fields = new[] { BeerField.Name } },
            ApiJson.Options,
            TestContext.Current.CancellationToken);
        approval.StatusCode.Should().Be(HttpStatusCode.NoContent);

        (await RejectChangeAsync(change, StrikeReason.OffensiveContent)).Should().Be(HttpStatusCode.NotFound);

        (await ReadOwnAsync()).Should().BeEmpty();
    }

    [Theory]
    [InlineData("Nobody")]
    [InlineData("%20")]
    [InlineData("Admin")]
    public async Task Gives_no_strike_to_an_unknown_member_nor_to_the_admin(string username)
    {
        (await SendAsync(HttpMethod.Put, username, Guid.CreateVersion7())).Should().Be(HttpStatusCode.NotFound);
        (await SendAsync(HttpMethod.Delete, username, Guid.CreateVersion7())).Should().Be(HttpStatusCode.NotFound);
    }

    private async Task<Guid> GiveAsync(StrikeReason reason, Guid? id = null)
    {
        var strike = id ?? Guid.CreateVersion7();
        (await SendAsync(HttpMethod.Put, NameOfLucas, strike, reason)).Should().Be(HttpStatusCode.NoContent);
        return strike;
    }

    private async Task<HttpStatusCode> SendAsync(
        HttpMethod method,
        string username,
        Guid strike,
        StrikeReason reason = StrikeReason.FakeBeer)
    {
        using var request = new HttpRequestMessage(
            method,
            new Uri($"/admin/members/{username}/strikes/{strike}", UriKind.Relative));
        request.Content = method == HttpMethod.Put
            ? JsonContent.Create(new { reason }, options: ApiJson.Options)
            : null;
        using var response = await Admin.SendAsync(request, TestContext.Current.CancellationToken);
        return response.StatusCode;
    }

    private static async Task<HttpStatusCode> AcknowledgeAsync(HttpClient member, Guid strike)
    {
        using var response = await member.PutAsync(
            new Uri($"/me/strikes/{strike}/acknowledgement", UriKind.Relative),
            content: null,
            TestContext.Current.CancellationToken);
        return response.StatusCode;
    }

    private async Task<HttpStatusCode> RejectAsync(Guid addition, StrikeReason? strike)
    {
        using var response = await Admin.PutAsJsonAsync(
            new Uri($"/admin/additions/{addition}/rejection", UriKind.Relative),
            new { strike },
            ApiJson.Options,
            TestContext.Current.CancellationToken);
        return response.StatusCode;
    }

    private static Uri RejectionOf(Guid change) => new($"/admin/change-requests/{change}/rejection", UriKind.Relative);

    private async Task<HttpStatusCode> RejectChangeAsync(Guid change, StrikeReason strike)
    {
        using var response = await Admin.PutAsJsonAsync(
            RejectionOf(change),
            new { strike },
            ApiJson.Options,
            TestContext.Current.CancellationToken);
        return response.StatusCode;
    }

    private async Task SuggestAsync(string name, BeerId? beer = null)
    {
        using var response = await Lucas.PostAsJsonAsync(
            new Uri($"/beers/{(beer ?? PostgresApiFixture.Blonde).Value}/change-requests", UriKind.Relative),
            new { corrections = new[] { new { field = BeerField.Name, value = name } } },
            ApiJson.Options,
            TestContext.Current.CancellationToken);
        response.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }

    private async Task<Guid> ReadAdditionToCheckAsync() =>
        (await Admin.ReadAsync<ReviewsResponse>("/admin/reviews"))
            .Additions.Single(addition => addition.Member == NameOfLucas).Id;

    private async Task<Guid> ReadChangeToCheckAsync() =>
        (await Admin.ReadAsync<ReviewsResponse>("/admin/reviews"))
            .ChangeRequests.Single(change => change.Member == NameOfLucas).Id;

    private Task<IReadOnlyList<OwnStrikeResponse>> ReadOwnAsync() =>
        Lucas.ReadAsync<IReadOnlyList<OwnStrikeResponse>>("/me/strikes");

    private Task<MemberAdditionsResponse> ReadAdditionsAsync() =>
        Admin.ReadAsync<MemberAdditionsResponse>($"/admin/members/{NameOfLucas}/additions");

    private Task<int> MoveBackAsync(DateTimeOffset at) => Api.InDatabaseAsync(context => context.Strikes.ExecuteUpdateAsync(
        change => change.SetProperty(strike => strike.GivenAt, at),
        TestContext.Current.CancellationToken));

    private Task<bool> IsStoredAsync(Guid strike) => Api.InDatabaseAsync(context => context.Strikes.AnyAsync(
        stored => stored.Id == new StrikeId(strike),
        TestContext.Current.CancellationToken));

    private async Task EraseAsync()
    {
        using var scope = Api.CreateScope();
        await scope.ServiceProvider.GetRequiredService<EraseExpired>().ExecuteAsync(TestContext.Current.CancellationToken);
    }
}
