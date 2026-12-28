using AwesomeAssertions;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Decaps.Infrastructure.Persistence;

namespace Decaps.Api.IntegrationTests;

public sealed class MemberStoreTests(PostgresApiFixture database) : IClassFixture<PostgresApiFixture>
{
    private static readonly DateTimeOffset Now = new(2026, 12, 24, 20, 0, 0, TimeSpan.Zero);

    [Fact]
    public async Task Lets_a_sign_up_be_used_once_when_two_phones_read_it_before_either_joins()
    {
        var signUp = await StartAsync("shared-sign-up");

        (await JoinAsync(signUp, "PhoneOne")).Should().Be(JoinOutcome.Joined);
        (await JoinAsync(signUp, "PhoneTwo")).Should().Be(JoinOutcome.SignUpUsed);
    }

    [Fact]
    public async Task Lets_an_email_join_once_when_it_has_two_sign_ups()
    {
        var first = await StartAsync("shared-email");
        var second = await StartAsync("shared-email");

        (await JoinAsync(first, "TabletOne")).Should().Be(JoinOutcome.Joined);
        (await JoinAsync(second, "TabletTwo")).Should().Be(JoinOutcome.SignUpUsed);
    }

    [Fact]
    public async Task Says_when_the_username_was_taken_by_someone_else()
    {
        var first = await StartAsync("first-email");
        var second = await StartAsync("second-email");

        (await JoinAsync(first, "Wanted")).Should().Be(JoinOutcome.Joined);
        (await JoinAsync(second, "Wanted")).Should().Be(JoinOutcome.UsernameTaken);
    }

    private Task<SignUp> StartAsync(string email) =>
        database.InDatabaseAsync(async context =>
        {
            var signUp = SignUp.Start(new EmailHash(email), SessionToken.Generate(), Now.AddHours(1));
            context.SignUps.Add(signUp);
            await context.SaveChangesAsync(TestContext.Current.CancellationToken);
            return signUp;
        });

    private Task<JoinOutcome> JoinAsync(SignUp signUp, string name) =>
        database.InDatabaseAsync(context =>
        {
            Username.TryCreate(name, out var username);
            var member = Member.Join(username, signUp.EmailHash, BadgeColor.Amber, MemberLanguage.French, Now);
            var session = Session.OpenAt(Now, member.Id, SessionToken.Generate(), device: default);
            return new EfMemberStore(context, TimeProvider.System).TryJoinAsync(member, session, signUp, TestContext.Current.CancellationToken);
        });
}
