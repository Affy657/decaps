using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;
using Decaps.Api.Members;
using Decaps.Domain.Members;
using Decaps.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Decaps.Api.IntegrationTests;

public sealed class SignInEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private Task<int> JoinedLongAgoAsync(Username username) => api.InDatabaseAsync(context =>
        context.Members.Where(member => member.Username == username).ExecuteUpdateAsync(
            change => change.SetProperty(
                member => member.AdultConfirmedAt,
                TimeProvider.System.GetUtcNow().AddDays(-2)),
            Cancelled));

    private static int _people;

    private readonly string _email = $"person{Interlocked.Increment(ref _people)}@example.com";

    public ValueTask InitializeAsync() => new(ForgetSentCodesAsync());

    public ValueTask DisposeAsync() => ValueTask.CompletedTask;

    [Fact]
    public async Task Goes_from_an_email_to_a_profile_then_signs_out_and_back_in()
    {
        using var phone = api.CreateClient();

        (await SignInAsync(phone)).Should().BeTrue("the person is new");
        using var refused = await phone.GetAsync(Address("/me"), Cancelled);
        await ShouldRefuseAsync(refused, HttpStatusCode.Unauthorized);

        using var created = await CreateProfileAsync(phone, "Adrien");
        created.StatusCode.Should().Be(HttpStatusCode.OK);
        await ShouldBeProfileAsync(phone, "Adrien");

        using var signedOut = await phone.DeleteAsync(Address("/auth/sessions"), Cancelled);
        signedOut.StatusCode.Should().Be(HttpStatusCode.NoContent);
        using var gone = await phone.GetAsync(Address("/me"), Cancelled);
        await ShouldRefuseAsync(gone, HttpStatusCode.Unauthorized);

        await ForgetSentCodesAsync();
        (await SignInAsync(phone, invitation: null)).Should().BeFalse("the member already has a profile");
        await ShouldBeProfileAsync(phone, "Adrien");
    }

    [Fact]
    public async Task Hides_the_session_from_the_scripts_of_the_page()
    {
        using var phone = api.CreateClient();
        using var asked = await AskCodeAsync(phone);
        using var opened = await OpenAsync(phone, api.Codes.For(_email));

        var cookie = opened.Headers.GetValues("Set-Cookie").Should().ContainSingle().Subject;

        cookie.Should().StartWith($"{SessionCookie.Name}=")
            .And.Contain("path=/").And.Contain("httponly").And.Contain("samesite=lax");
    }

    [Fact]
    public async Task Keeps_neither_the_address_nor_the_code_in_the_database()
    {
        using var phone = api.CreateClient();
        using var asked = await AskCodeAsync(phone);

        var rows = await api.ReadEveryRowAsync();

        rows.Should().NotContain(_email).And.NotContain($">{api.Codes.For(_email)}<");
    }

    [Fact]
    public async Task Says_which_part_of_a_sign_in_is_wrong()
    {
        using var phone = api.CreateClient();
        using var noAddress = await phone.PostAsJsonAsync(
            Address("/auth/codes"),
            new { email = "nobody", language = "french" },
            Cancelled);
        await ShouldRefuseAsync(noAddress, HttpStatusCode.BadRequest, "invalidEmail");
        using var noAddressEither = await phone.PostAsJsonAsync(
            Address("/auth/sessions"),
            new { email = "nobody", code = "123456" },
            Cancelled);
        await ShouldRefuseAsync(noAddressEither, HttpStatusCode.BadRequest, "invalidEmail");
        using var tooEarly = await OpenAsync(phone, "123456");
        await ShouldRefuseAsync(tooEarly, HttpStatusCode.BadRequest, "expiredCode");

        using var asked = await AskCodeAsync(phone);
        using var malformed = await OpenAsync(phone, "12");
        await ShouldRefuseAsync(malformed, HttpStatusCode.BadRequest, "wrongCode");
        using var wrong = await OpenAsync(phone, WrongCode());
        await ShouldRefuseAsync(wrong, HttpStatusCode.BadRequest, "wrongCode");
    }

    [Fact]
    public async Task Counts_every_mistake_even_when_they_arrive_together()
    {
        using var phone = api.CreateClient();
        using var asked = await AskCodeAsync(phone);
        var wrongCode = WrongCode();

        await Task.WhenAll(Enumerable.Range(0, 12).Select(async _ =>
        {
            using var answer = await OpenAsync(phone, wrongCode);
            answer.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        }));

        using var late = await OpenAsync(phone, api.Codes.For(_email));
        await ShouldRefuseAsync(late, HttpStatusCode.BadRequest, "expiredCode");
    }

    [Fact]
    public async Task Says_how_long_to_wait_before_another_code()
    {
        using var phone = api.CreateClient();
        using var first = await AskCodeAsync(phone);
        first.StatusCode.Should().Be(HttpStatusCode.Accepted);

        using var second = await AskCodeAsync(phone);

        await ShouldRefuseAsync(second, HttpStatusCode.TooManyRequests, "tooManyCodes");
        second.Headers.RetryAfter!.Delta.Should().BePositive().And.BeLessThanOrEqualTo(TimeSpan.FromSeconds(30));
    }

    [Fact]
    public async Task Says_that_the_email_did_not_leave()
    {
        using var phone = api.CreateClient();

        using var answer = await phone.PostAsJsonAsync(
            Address("/auth/codes"),
            new { email = SentCodes.UnreachableEmail, language = "french", invitation = PostgresApiFixture.Invitation },
            Cancelled);

        await ShouldRefuseAsync(answer, HttpStatusCode.ServiceUnavailable, "emailNotSent");
    }

    [Fact]
    public async Task Sends_nothing_to_a_stranger_without_an_invitation()
    {
        using var phone = api.CreateClient();

        using var answer = await AskCodeAsync(phone, invitation: "guess");

        answer.StatusCode.Should().Be(HttpStatusCode.Accepted);
        api.Codes.For(_email).Should().BeNull();
    }

    [Fact]
    public async Task Answers_everyone_alike_when_the_invitation_has_used_up_its_emails()
    {
        using var phone = api.CreateClient();
        await SignInAsync(phone, email: $"member-{_email}");
        using var created = await CreateProfileAsync(phone, "Fidèle");
        await ForgetSentCodesAsync();
        await SpendTheEmailsOfTheInvitationAsync();

        using var member = await AskCodeAsync(phone, email: $"member-{_email}");
        using var stranger = await AskCodeAsync(phone);

        foreach (var answer in new[] { member, stranger })
        {
            answer.StatusCode.Should().Be(HttpStatusCode.Accepted);
            (await answer.Content.ReadFromJsonAsync<LoginCodeResponse>(ApiJson.Options, Cancelled))
                .Should().Be(new LoginCodeResponse(MembersOnly: true));
        }

        api.Codes.For($"member-{_email}").Should().NotBeNull();
        api.Codes.CountFor(_email).Should().Be(0);
    }

    [Fact]
    public async Task Lets_a_member_invite_a_friend()
    {
        using var member = await api.CreateMemberClientAsync();
        using var friend = api.CreateClient();

        var invitation = await member.ReadAsync<InvitationResponse>("/me/invitation");

        (await SignInAsync(friend, invitation.Code)).Should().BeTrue("the friend is new");
    }

    [Fact]
    public async Task Opens_the_account_of_an_admin_without_an_invitation()
    {
        using var phone = api.CreateClient();

        (await SignInAsync(phone, invitation: null, PostgresApiFixture.AdminEmail)).Should().BeTrue("the admin is new");
        using var created = await CreateProfileAsync(phone, "Patronne");

        created.StatusCode.Should().Be(HttpStatusCode.OK);
        await ShouldBeProfileAsync(phone, "Patronne");
    }

    [Fact]
    public async Task Refuses_a_profile_that_breaks_a_rule_and_lets_the_person_correct_it()
    {
        using var lucas = api.CreateClient();
        await SignInAsync(lucas);
        using var first = await CreateProfileAsync(lucas, "Éloi");
        first.StatusCode.Should().Be(HttpStatusCode.OK);

        await ForgetSentCodesAsync();
        using var phone = api.CreateClient();
        await SignInAsync(phone, email: $"other-{_email}");

        using var tooYoung = await CreateProfileAsync(phone, "Lucie", adultConfirmed: false);
        await ShouldRefuseAsync(tooYoung, HttpStatusCode.BadRequest, "adultsOnly");
        using var unreadable = await CreateProfileAsync(phone, "Lu cie");
        await ShouldRefuseAsync(unreadable, HttpStatusCode.BadRequest, "invalidUsername");
        using var dotted = await CreateProfileAsync(phone, "Lucie.");
        await ShouldRefuseAsync(dotted, HttpStatusCode.BadRequest, "invalidUsername");
        using var taken = await CreateProfileAsync(phone, "eloi");
        await ShouldRefuseAsync(taken, HttpStatusCode.Conflict, "usernameTaken");
        using var corrected = await CreateProfileAsync(phone, "Lucie");
        corrected.StatusCode.Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task Creates_no_profile_without_a_recent_sign_in()
    {
        using var visitor = api.CreateClient();
        using var refused = await CreateProfileAsync(visitor, "Nobody");
        await ShouldRefuseAsync(refused, HttpStatusCode.Unauthorized, "signUpExpired");

        using var member = await api.CreateMemberClientAsync();
        using var second = await CreateProfileAsync(member, "Twice");
        await ShouldRefuseAsync(second, HttpStatusCode.Unauthorized, "signUpExpired");
    }

    [Fact]
    public async Task Creates_one_profile_when_two_phones_of_one_person_finish_together()
    {
        using var phone = api.CreateClient();
        using var tablet = api.CreateClient();
        await SignInAsync(phone);
        await ForgetSentCodesAsync();
        await SignInAsync(tablet);

        using var first = await CreateProfileAsync(phone, "First");
        using var second = await CreateProfileAsync(tablet, "Second");

        first.StatusCode.Should().Be(HttpStatusCode.OK);
        await ShouldRefuseAsync(second, HttpStatusCode.Unauthorized, "signUpExpired");
    }

    [Fact]
    public async Task Warns_a_member_by_email_about_each_new_device_three_times_a_day()
    {
        using var phone = api.CreateClient();
        await SignInAsync(phone);
        var name = $"Warned{Guid.CreateVersion7().ToString("N")[^8..]}";
        Username.TryCreate(name, out var username).Should().BeTrue();
        (await CreateProfileAsync(phone, name)).Dispose();
        using var firstDay = api.CreateClient();
        await ForgetSentCodesAsync();
        await SignInAsync(firstDay);
        api.Alerts.For(_email).Should().BeEmpty("the member joined today");
        await JoinedLongAgoAsync(username);
        await ForgetSentCodesAsync();
        await SignInAsync(phone);
        api.Alerts.For(_email).Should().BeEmpty("the phone was already signed in");

        for (var device = 0; device < 4; device++)
        {
            using var tablet = api.CreateClient();
            tablet.DefaultRequestHeaders.UserAgent.ParseAdd("Mozilla/5.0 (Linux; Android 16; K) Chrome/143.0.0.0 Safari/537.36");
            await ForgetSentCodesAsync();
            await SignInAsync(tablet);
        }

        api.Alerts.For(_email).Should().Equal(
            Enumerable.Repeat(new SignInDevice(DeviceSystem.Android, Browser.Chrome), 3));
    }

    [Fact]
    public async Task Sends_one_email_when_the_same_request_arrives_many_times_at_once()
    {
        using var phone = api.CreateClient();

        var answers = await Task.WhenAll(Enumerable.Range(0, 12).Select(async _ =>
        {
            using var answer = await AskCodeAsync(phone);
            return answer.StatusCode;
        }));

        answers.Should().ContainSingle(status => status == HttpStatusCode.Accepted);
        api.Codes.CountFor(_email).Should().Be(1);
    }

    [Fact]
    public async Task Says_when_no_code_can_leave_before_a_long_time()
    {
        using var phone = api.CreateClient();
        using var asked = await AskCodeAsync(phone);
        await api.InDatabaseAsync(async context =>
        {
            var sent = await context.LoginCodes.OrderBy(code => code.SentAt).LastAsync(Cancelled);
            context.AddRange(Enumerable.Range(2, 9).Select(hours =>
                LoginCode.Send(sent.EmailHash, sent.CodeHash, sent.SentAt.AddHours(-hours), isEmailed: true)));
            return await context.SaveChangesAsync(Cancelled);
        });

        using var refused = await AskCodeAsync(phone);

        await ShouldRefuseAsync(refused, HttpStatusCode.TooManyRequests, "noMoreCodesForNow");
    }

    [Fact]
    public async Task Opens_nothing_with_an_older_code_once_the_last_one_was_used()
    {
        using var phone = api.CreateClient();
        using var asked = await AskCodeAsync(phone);
        var older = api.Codes.For(_email);
        await MakeSentCodesOlderAsync();
        using var askedAgain = await AskCodeAsync(phone);
        using var opened = await OpenAsync(phone, api.Codes.For(_email));
        opened.StatusCode.Should().Be(HttpStatusCode.OK);

        using var again = await OpenAsync(phone, older);

        await ShouldRefuseAsync(again, HttpStatusCode.BadRequest, "expiredCode");
        using var askedAtOnce = await AskCodeAsync(phone);
        await ShouldRefuseAsync(askedAtOnce, HttpStatusCode.TooManyRequests, "tooManyCodes");
    }

    [Fact]
    public async Task Opens_one_session_when_the_code_arrives_twice_at_once()
    {
        using var phone = api.CreateClient();
        using var asked = await AskCodeAsync(phone);
        var code = api.Codes.For(_email);

        var answers = await Task.WhenAll(Enumerable.Range(0, 4).Select(async _ =>
        {
            using var answer = await OpenAsync(phone, code);
            return answer.StatusCode;
        }));

        answers.Should().ContainSingle(status => status == HttpStatusCode.OK);
    }

    [Fact]
    public async Task Keeps_the_code_received_when_someone_asks_again_without_the_invitation()
    {
        using var phone = api.CreateClient();
        using var asked = await AskCodeAsync(phone);
        await MakeSentCodesOlderAsync();
        using var askedWithout = await AskCodeAsync(phone, invitation: null);
        askedWithout.StatusCode.Should().Be(HttpStatusCode.Accepted);

        using var opened = await OpenAsync(phone, api.Codes.For(_email));

        opened.StatusCode.Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task Gives_a_person_who_already_joined_no_reproach_about_their_own_username()
    {
        using var phone = api.CreateClient();
        using var tablet = api.CreateClient();
        await SignInAsync(phone);
        await ForgetSentCodesAsync();
        await SignInAsync(tablet);

        using var first = await CreateProfileAsync(phone, "Mine");
        using var second = await CreateProfileAsync(tablet, "Mine");

        first.StatusCode.Should().Be(HttpStatusCode.OK);
        await ShouldRefuseAsync(second, HttpStatusCode.Unauthorized, "signUpExpired");
    }

    [Fact]
    public async Task Closes_what_the_phone_had_opened_before_a_new_sign_in()
    {
        using var phone = api.CreateClient();
        using var asked = await AskCodeAsync(phone);
        using var opened = await OpenAsync(phone, api.Codes.For(_email));
        using var copy = api.CreateClientWithSession(ReadToken(opened));

        await ForgetSentCodesAsync();
        await SignInAsync(phone);

        using var refused = await CreateProfileAsync(copy, "Copy");
        await ShouldRefuseAsync(refused, HttpStatusCode.Unauthorized, "signUpExpired");
    }

    [Fact]
    public async Task Forgets_an_unfinished_sign_up_on_sign_out()
    {
        using var phone = api.CreateClient();
        using var asked = await AskCodeAsync(phone);
        using var opened = await OpenAsync(phone, api.Codes.For(_email));
        using var copy = api.CreateClientWithSession(ReadToken(opened));

        using var signedOut = await phone.DeleteAsync(Address("/auth/sessions"), Cancelled);

        using var refused = await CreateProfileAsync(copy, "Copy");
        await ShouldRefuseAsync(refused, HttpStatusCode.Unauthorized, "signUpExpired");
    }

    [Fact]
    public async Task Keeps_the_code_of_a_screen_when_another_one_guesses_or_asks_for_the_same_address()
    {
        using var phone = api.CreateClient();
        using var stranger = api.CreateClient();
        using var asked = await AskCodeAsync(phone, screen: "phone");
        var code = api.Codes.For(_email);
        await MakeSentCodesOlderAsync();
        using var askedElsewhere = await AskCodeAsync(stranger, screen: "stranger");
        for (var guess = 0; guess < 6; guess++)
        {
            foreach (var screen in new[] { null, "stranger" })
            {
                using var guessed = await OpenAsync(stranger, WrongCode(), screen: screen);
                guessed.StatusCode.Should().Be(HttpStatusCode.BadRequest);
            }
        }

        using var stolen = await OpenAsync(stranger, code);
        await ShouldRefuseAsync(stolen, HttpStatusCode.BadRequest, "expiredCode");
        using var opened = await OpenAsync(phone, code, screen: "phone");
        opened.StatusCode.Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task Sends_a_code_even_after_someone_elsewhere_used_up_theirs_for_the_address()
    {
        using var phone = CreateClientFrom("203.0.113.7");
        using var stranger = CreateClientFrom("198.51.100.4");
        using var asked = await AskCodeAsync(stranger);
        using var tooSoon = await AskCodeAsync(stranger);
        await ShouldRefuseAsync(tooSoon, HttpStatusCode.TooManyRequests, "tooManyCodes");

        using var sent = await AskCodeAsync(phone);

        sent.StatusCode.Should().Be(HttpStatusCode.Accepted);
        api.Codes.CountFor(_email).Should().Be(2);
    }

    [Fact]
    public async Task Refuses_a_screen_that_is_not_a_hash()
    {
        using var phone = api.CreateClient();

        using var refused = await phone.PostAsJsonAsync(
            Address("/auth/codes"),
            new { email = _email, language = "french", screen = "phone" },
            Cancelled);

        await ShouldRefuseAsync(refused, HttpStatusCode.BadRequest, "unexpected");
    }

    private HttpClient CreateClientFrom(string visitor)
    {
        var client = api.CreateClient();
        client.DefaultRequestHeaders.Add("X-Forwarded-For", $"{visitor}, 192.0.2.1");
        return client;
    }

    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    private static Uri Address(string path) => new(path, UriKind.Relative);

    private static async Task ShouldRefuseAsync(HttpResponseMessage answer, HttpStatusCode status, string? code = null)
    {
        answer.StatusCode.Should().Be(status);
        if (code is not null)
        {
            using var problem = await answer.Content.ReadFromJsonAsync<JsonDocument>(Cancelled);
            problem!.RootElement.GetProperty("code").GetString().Should().Be(code);
        }
    }

    private static async Task ShouldBeProfileAsync(HttpClient client, string username)
    {
        var profile = await client.GetFromJsonAsync<ProfileResponse>(Address("/me"), ApiJson.Options, Cancelled);
        profile!.Username.Should().Be(username);
        profile.BadgeColor.Should().Be(BadgeColor.Green);
        profile.Language.Should().Be(MemberLanguage.French);
        profile.MemberSince.Should().BeCloseTo(TimeProvider.System.GetUtcNow(), TimeSpan.FromMinutes(1));
    }

    private static Task<HttpResponseMessage> CreateProfileAsync(
        HttpClient client,
        string username,
        bool adultConfirmed = true) =>
        client.PostAsJsonAsync(
            Address("/me"),
            new { username, badgeColor = "green", language = "french", adultConfirmed },
            Cancelled);

    private Task<HttpResponseMessage> AskCodeAsync(
        HttpClient client,
        string? invitation = PostgresApiFixture.Invitation,
        string? email = null,
        string? screen = null) =>
        client.PostAsJsonAsync(
            Address("/auth/codes"),
            new
            {
                email = email ?? _email,
                language = "french",
                invitation,
                screen = screen is null ? null : ScreenHash.Of(screen).Value,
            },
            Cancelled);

    private Task<HttpResponseMessage> OpenAsync(
        HttpClient client,
        string? code,
        string? email = null,
        string? screen = null) =>
        client.PostAsJsonAsync(
            Address("/auth/sessions"),
            new { email = email ?? _email, code, screenKey = screen },
            Cancelled);

    private async Task<bool> SignInAsync(
        HttpClient client,
        string? invitation = PostgresApiFixture.Invitation,
        string? email = null)
    {
        using var asked = await AskCodeAsync(client, invitation, email);
        asked.StatusCode.Should().Be(HttpStatusCode.Accepted);
        using var opened = await OpenAsync(client, api.Codes.For(email ?? _email), email);
        opened.StatusCode.Should().Be(HttpStatusCode.OK);
        var session = await opened.Content.ReadFromJsonAsync<SessionResponse>(ApiJson.Options, Cancelled);
        return session!.ProfileNeeded;
    }

    private string WrongCode() => api.Codes.For(_email) == "000000" ? "000001" : "000000";

    private static string ReadToken(HttpResponseMessage opened) =>
        opened.Headers.GetValues("Set-Cookie").Single()[$"{SessionCookie.Name}=".Length..].Split(';')[0];

    private async Task MakeSentCodesOlderAsync()
    {
        using var scope = api.CreateScope();
        await scope.ServiceProvider.GetRequiredService<DecapsDbContext>().Database
            .ExecuteSqlAsync($"UPDATE login_codes SET sent_at = sent_at - interval '1 minute'", Cancelled);
    }

    private Task<int> SpendTheEmailsOfTheInvitationAsync() => api.InDatabaseAsync(context =>
    {
        var now = TimeProvider.System.GetUtcNow();
        context.AddRange(Enumerable.Range(0, 30).Select(person =>
            LoginCode.Send(new EmailHash($"person {person}"), "code", now, isEmailed: true, isInvited: true)));
        return context.SaveChangesAsync(Cancelled);
    });

    private async Task ForgetSentCodesAsync()
    {
        using var scope = api.CreateScope();
        await scope.ServiceProvider.GetRequiredService<DecapsDbContext>()
            .LoginCodes.ExecuteDeleteAsync(Cancelled);
    }
}
