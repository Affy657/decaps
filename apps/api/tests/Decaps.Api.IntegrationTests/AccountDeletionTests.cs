using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Api.Reviews;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Api.IntegrationTests;

public sealed class AccountDeletionTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>
{
    [Fact]
    public async Task Leaves_nothing_of_the_member_and_everything_of_the_others()
    {
        using var other = await api.CreateMemberClientAsync(collected: PostgresApiFixture.Blonde);
        var before = await api.ReadEveryRowAsync();
        using var phone = await api.CreateMemberClientAsync(collected: PostgresApiFixture.Blonde);
        using var tablet = await SignInAgainAndLeaveASignUpAsync(phone);
        using var device = new FakeDevice();
        await device.RegisterAsync(phone);
        using var authenticator = new FakeAuthenticator();
        await authenticator.RegisterAsync(phone);
        await FollowAsync(phone, other);
        await FollowAsync(other, phone);
        await CheerAsync(phone, other);
        await CheerAsync(other, phone);
        await SendABeerAsync(phone, other);
        await SendABeerAsync(other, phone);
        await WishAsync(phone);
        await KeepTheCanAsync(phone);

        using var deleted = await phone.DeleteAsync(Me, Cancelled);

        deleted.StatusCode.Should().Be(HttpStatusCode.NoContent);
        deleted.Headers.GetValues("Set-Cookie").Should().ContainSingle().Which.Should().StartWith("__session=;");
        (await api.ReadEveryRowAsync()).Should().Be(before);
        (await StatusOfAsync(phone)).Should().Be(HttpStatusCode.Unauthorized);
        (await StatusOfAsync(tablet)).Should().Be(HttpStatusCode.Unauthorized);
        (await StatusOfAsync(other)).Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task Keeps_the_beers_added_to_the_catalog_without_their_author()
    {
        using var phone = await api.CreateMemberClientAsync();
        var code = SampleCodes.Next();
        using var form = SampleForms.ContentOf(SampleForms.Addition(Guid.CreateVersion7(), code.Value, name: "Canular Cerise"));
        using var added = await phone.PostAsync(new Uri("/codes", UriKind.Relative), form, Cancelled);
        added.EnsureSuccessStatusCode();

        using var deleted = await phone.DeleteAsync(Me, Cancelled);

        deleted.StatusCode.Should().Be(HttpStatusCode.NoContent);
        var addition = await api.InDatabaseAsync(context =>
            context.Additions.SingleAsync(candidate => candidate.Gtin == code, Cancelled));
        addition.MemberId.Should().BeNull();
        addition.BeerId.Should().NotBeNull();
    }

    [Fact]
    public async Task Keeps_the_cans_waiting_for_the_admin_without_their_author()
    {
        using var phone = await api.CreateMemberClientAsync();
        using var admin = await api.CreateAdminClientAsync();
        var code = SampleCodes.Next();
        using var form = SampleForms.ContentOf(SampleForms.Extra(code.Value, "Turbo Mouette Citron"));
        using var added = await phone.PostAsync(new Uri("/me/extras", UriKind.Relative), form, Cancelled);
        added.EnsureSuccessStatusCode();

        using var deleted = await phone.DeleteAsync(Me, Cancelled);

        var waiting = (await admin.ReadAsync<ReviewsResponse>("/admin/reviews")).Extras.Single(extra => extra.Gtin == code.Value);
        waiting.Member.Should().BeNull();
        using var approved = await admin.PutAsJsonAsync(
            new Uri($"/admin/extra-additions/{waiting.Id}/approval", UriKind.Relative),
            new { name = "Turbo Mouette Citron", format = "slimCan25" },
            Cancelled);
        approved.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }

    private static readonly Uri Me = new("/me", UriKind.Relative);

    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    private static async Task<HttpStatusCode> StatusOfAsync(HttpClient client)
    {
        using var answer = await client.GetAsync(Me, Cancelled);
        return answer.StatusCode;
    }

    private static async Task<string?> UsernameOfAsync(HttpClient client) =>
        (await client.GetFromJsonAsync<JsonElement>(Me, Cancelled)).GetProperty("username").GetString();

    private static async Task FollowAsync(HttpClient follower, HttpClient followed)
    {
        var path = new Uri($"/me/following/{await UsernameOfAsync(followed)}", UriKind.Relative);
        using var answer = await follower.PutAsync(path, content: null, Cancelled);
        answer.EnsureSuccessStatusCode();
    }

    private static async Task CheerAsync(HttpClient member, HttpClient friend)
    {
        var beer = PostgresApiFixture.Blonde.Value;
        var path = new Uri($"/members/{await UsernameOfAsync(friend)}/collection/{beer}/cheer", UriKind.Relative);
        using var answer = await member.PutAsync(path, content: null, Cancelled);
        answer.EnsureSuccessStatusCode();
    }

    private static async Task WishAsync(HttpClient member)
    {
        var path = new Uri($"/me/wishes/{PostgresApiFixture.Blonde.Value}", UriKind.Relative);
        using var answer = await member.PutAsync(path, content: null, Cancelled);
        answer.EnsureSuccessStatusCode();
    }

    private static async Task KeepTheCanAsync(HttpClient member)
    {
        var path = new Uri($"/me/extras/{PostgresApiFixture.Gull.Value}", UriKind.Relative);
        using var answer = await member.PutAsJsonAsync(path, new { rating = 4, liked = true }, Cancelled);
        answer.EnsureSuccessStatusCode();
    }

    private async Task SendABeerAsync(HttpClient sender, HttpClient recipient)
    {
        Username.TryCreate(await UsernameOfAsync(sender), out var from);
        Username.TryCreate(await UsernameOfAsync(recipient), out var to);
        await api.InDatabaseAsync(async context =>
        {
            var members = await context.Members
                .Where(member => member.Username == from || member.Username == to)
                .ToDictionaryAsync(member => member.Username, member => member.Id, Cancelled);
            var now = TimeProvider.System.GetUtcNow();
            context.SentBeers.Add(SentBeer.Send(members[from], members[to], PostgresApiFixture.Blonde, SentWord.Loved, now));
            return await context.SaveChangesAsync(Cancelled);
        });
    }

    private async Task<HttpClient> SignInAgainAndLeaveASignUpAsync(HttpClient client)
    {
        Username.TryCreate(await UsernameOfAsync(client), out var known);
        var token = SessionToken.Generate();
        await api.InDatabaseAsync(async context =>
        {
            var member = await context.Members.SingleAsync(candidate => candidate.Username == known, Cancelled);
            var tomorrow = TimeProvider.System.GetUtcNow() + TimeSpan.FromDays(1);
            context.Sessions.Add(Session.Open(member.Id, token, tomorrow));
            context.SignUps.Add(SignUp.Start(member.EmailHash, SessionToken.Generate(), tomorrow));
            return await context.SaveChangesAsync(Cancelled);
        });
        return api.CreateClientWithSession(token.Value);
    }
}
