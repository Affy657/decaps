using AwesomeAssertions;
using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class SendLoginCodeTests
{
    private const string Invitation = "invitation";
    private static readonly DateTimeOffset Now = new(2026, 12, 24, 20, 0, 0, TimeSpan.Zero);
    private readonly InMemoryAccounts _accounts = new();
    private readonly KnownAdmins _admins = new();
    private readonly List<TimeSpan> _delays = [];
    private readonly RecordingSender _sender = new();

    [Fact]
    public async Task Sends_an_invited_person_the_code_whose_hash_is_kept_for_ten_minutes()
    {
        (await SendAsync()).Should().BeOfType<SendLoginCodeResult.Sent>();

        var (email, digits, language) = _sender.Sent.Should().ContainSingle().Subject;
        email.Value.Should().Be("prenom@exemple.fr");
        language.Should().Be(MemberLanguage.English);
        var kept = _accounts.Codes.Should().ContainSingle().Subject;
        kept.CodeHash.Should().Be(_accounts.Hash(_accounts.Hash(email), digits));
        kept.ExpiresAt.Should().Be(Now.AddMinutes(10));
        kept.AttemptsLeft.Should().Be(5);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("another")]
    public async Task Answers_a_stranger_without_an_invitation_the_same_but_sends_nothing(string? invitation)
    {
        (await SendAsync(invitation: invitation)).Should().BeOfType<SendLoginCodeResult.Sent>();
        (await SendAsync(invitation: invitation)).Should().BeOfType<SendLoginCodeResult.TooMany>();

        _sender.Sent.Should().BeEmpty();
        _delays.Should().Equal(TimeSpan.FromSeconds(2));
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task Sends_a_member_a_code_without_an_invitation_and_answers_as_to_a_stranger(bool isBroken)
    {
        _accounts.Members.Add(SampleMembers.Of("Adrien", _accounts.Hash(Email("prenom@exemple.fr"))));
        _sender.IsBroken = isBroken;

        (await SendAsync(invitation: null)).Should().BeOfType<SendLoginCodeResult.Sent>();

        _sender.Sent.Should().HaveCount(isBroken ? 0 : 1);
        _delays.Should().Equal(TimeSpan.FromSeconds(2));
    }

    [Fact]
    public async Task Sends_an_admin_who_has_no_account_yet_a_code_without_an_invitation()
    {
        _admins.Emails.Add(_accounts.Hash(Email("prenom@exemple.fr")));

        (await SendAsync(invitation: null)).Should().BeOfType<SendLoginCodeResult.Sent>();

        _sender.Sent.Should().ContainSingle();
        _delays.Should().Equal(TimeSpan.FromSeconds(2));
    }

    [Fact]
    public async Task Waits_half_a_minute_between_two_codes_for_one_address()
    {
        await SendAsync(at: Now);

        (await SendAsync(at: Now.AddSeconds(20))).Should()
            .Be(new SendLoginCodeResult.TooMany(TimeSpan.FromSeconds(10)));
        (await SendAsync("autre@exemple.fr", at: Now.AddSeconds(20))).Should().BeOfType<SendLoginCodeResult.Sent>();
        (await SendAsync(at: Now.AddSeconds(30))).Should().BeOfType<SendLoginCodeResult.Sent>();
    }

    [Fact]
    public async Task Stops_after_five_codes_within_an_hour()
    {
        for (var minute = 0; minute < 5; minute++)
        {
            (await SendAsync(at: Now.AddMinutes(minute))).Should().BeOfType<SendLoginCodeResult.Sent>();
        }

        (await SendAsync(at: Now.AddMinutes(10))).Should()
            .Be(new SendLoginCodeResult.TooMany(TimeSpan.FromMinutes(50)));
        (await SendAsync(at: Now.AddMinutes(60))).Should().BeOfType<SendLoginCodeResult.Sent>();
    }

    [Fact]
    public async Task Stops_a_visitor_after_ten_codes_within_a_day_for_one_address()
    {
        for (var hour = 0; hour < 10; hour++)
        {
            (await SendAsync(at: Now.AddHours(hour))).Should().BeOfType<SendLoginCodeResult.Sent>();
        }

        (await SendAsync(at: Now.AddHours(12))).Should()
            .Be(new SendLoginCodeResult.TooMany(TimeSpan.FromHours(12)));
        (await SendAsync("autre@exemple.fr", at: Now.AddHours(12))).Should().BeOfType<SendLoginCodeResult.Sent>();
        (await SendAsync(at: Now.AddHours(24))).Should().BeOfType<SendLoginCodeResult.Sent>();
    }

    [Fact]
    public async Task Keeps_the_codes_of_a_visitor_apart_from_those_asked_elsewhere_for_the_address()
    {
        await SendAsync(visitor: "home");

        (await SendAsync(visitor: "home")).Should().BeOfType<SendLoginCodeResult.TooMany>();
        (await SendAsync(visitor: "elsewhere")).Should().BeOfType<SendLoginCodeResult.Sent>();
        (await SendAsync()).Should().BeOfType<SendLoginCodeResult.Sent>();
        _accounts.Codes.Select(code => code.Visitor).Should()
            .Equal(_accounts.HashVisitor("home"), _accounts.HashVisitor("elsewhere"), null);
    }

    [Fact]
    public async Task Stops_after_thirty_codes_within_a_day_for_one_address_wherever_they_were_asked()
    {
        for (var visitor = 0; visitor < 30; visitor++)
        {
            (await SendAsync(invitation: null, at: Now.AddMinutes(visitor), visitor: $"visitor {visitor}")).Should()
                .BeOfType<SendLoginCodeResult.Sent>();
        }

        (await SendAsync(invitation: null, at: Now.AddHours(1), visitor: "home")).Should()
            .Be(new SendLoginCodeResult.TooMany(TimeSpan.FromHours(23)));
        (await SendAsync("autre@exemple.fr", at: Now.AddHours(1), visitor: "home")).Should()
            .BeOfType<SendLoginCodeResult.Sent>();
    }

    [Fact]
    public async Task Leaves_emails_for_members_when_the_invitation_has_used_up_its_own()
    {
        _accounts.Members.Add(SampleMembers.Of("Adrien", _accounts.Hash(Email("prenom@exemple.fr"))));
        await SpendTheEmailsOfTheInvitationAsync();

        (await SendAsync(at: Now.AddHours(1))).Should().Be(new SendLoginCodeResult.Sent(MembersOnly: true));
        (await SendAsync(invitation: null, at: Now.AddHours(2))).Should()
            .Be(new SendLoginCodeResult.Sent(MembersOnly: false));

        _sender.Sent.Select(sent => sent.Email.Value).Skip(30).Should().Equal("prenom@exemple.fr", "prenom@exemple.fr");
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task Never_tells_who_is_a_member_when_the_invitation_has_used_up_its_emails(bool isMember)
    {
        if (isMember)
        {
            _accounts.Members.Add(SampleMembers.Of("Adrien", _accounts.Hash(Email("prenom@exemple.fr"))));
        }

        await SpendTheEmailsOfTheInvitationAsync();
        _sender.IsBroken = true;

        (await SendAsync(at: Now.AddHours(1))).Should().Be(new SendLoginCodeResult.Sent(MembersOnly: true));

        _delays.Should().Equal(TimeSpan.FromSeconds(2));
    }

    [Fact]
    public async Task Counts_a_member_who_holds_the_invitation_as_any_other_person_who_does()
    {
        _accounts.Members.Add(SampleMembers.Of("Adrien", _accounts.Hash(Email("person0@exemple.fr"))));

        await SpendTheEmailsOfTheInvitationAsync();

        (await SendAsync(at: Now.AddHours(1))).Should().Be(new SendLoginCodeResult.Sent(MembersOnly: true));
    }

    [Fact]
    public async Task Invites_again_a_day_later()
    {
        await SpendTheEmailsOfTheInvitationAsync();

        (await SendAsync(at: Now.AddDays(1))).Should().Be(new SendLoginCodeResult.Sent(MembersOnly: false));

        _sender.Sent.Should().HaveCount(31);
    }

    [Fact]
    public async Task Stops_every_email_after_fifty_within_a_day()
    {
        for (var person = 0; person < 50; person++)
        {
            _accounts.Members.Add(SampleMembers.Of($"Person{person}", _accounts.Hash(Email($"person{person}@exemple.fr"))));
            await SendAsync($"person{person}@exemple.fr", at: Now.AddMinutes(person));
        }

        (await SendAsync(at: Now.AddHours(4))).Should().Be(new SendLoginCodeResult.TooMany(TimeSpan.FromHours(20)));
        (await SendAsync(invitation: null, at: Now.AddHours(4))).Should().BeOfType<SendLoginCodeResult.TooMany>();
        _sender.Sent.Should().HaveCount(50);
    }

    [Fact]
    public async Task Does_not_count_strangers_among_the_emails_of_the_day()
    {
        for (var person = 0; person < 50; person++)
        {
            await SendAsync($"person{person}@exemple.fr", invitation: null);
        }

        (await SendAsync()).Should().BeOfType<SendLoginCodeResult.Sent>();
    }

    [Fact]
    public async Task Says_that_the_email_did_not_leave_and_still_counts_it()
    {
        _sender.IsBroken = true;

        (await SendAsync()).Should().BeOfType<SendLoginCodeResult.NotSent>();
        (await SendAsync()).Should().BeOfType<SendLoginCodeResult.TooMany>();
    }

    private async Task SpendTheEmailsOfTheInvitationAsync()
    {
        for (var person = 0; person < 30; person++)
        {
            await SendAsync($"person{person}@exemple.fr");
        }
    }

    private Task<SendLoginCodeResult> SendAsync(
        string email = "prenom@exemple.fr",
        string? invitation = Invitation,
        DateTimeOffset? at = null,
        string? visitor = null) =>
        new SendLoginCode(
            _accounts,
            new PrivateBeta(_accounts, _admins, new SingleInvitation()),
            _accounts,
            new SingleInvitation(),
            _sender,
            new HurriedTime(at ?? Now, _delays))
            .ExecuteAsync(
                new LoginCodeRequest(Email(email), MemberLanguage.English, invitation, Screen: null, visitor),
                TestContext.Current.CancellationToken);

    private static EmailAddress Email(string value)
    {
        EmailAddress.TryCreate(value, out var email).Should().BeTrue();
        return email;
    }

    private sealed class HurriedTime(DateTimeOffset now, List<TimeSpan> delays) : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => now;

        public override ITimer CreateTimer(TimerCallback callback, object? state, TimeSpan dueTime, TimeSpan period)
        {
            delays.Add(dueTime);
            return System.CreateTimer(callback, state, TimeSpan.Zero, period);
        }
    }

    private sealed class SingleInvitation : IInvitation
    {
        public string Code => Invitation;

        public bool Accepts(string? invitation) => invitation == Code;
    }

    private sealed class RecordingSender : ILoginCodeSender
    {
        public bool IsBroken { get; set; }

        public List<(EmailAddress Email, LoginDigits Digits, MemberLanguage Language)> Sent { get; } = [];

        public Task<bool> TrySendAsync(
            EmailAddress email,
            LoginDigits digits,
            MemberLanguage language,
            CancellationToken cancellationToken)
        {
            if (!IsBroken)
            {
                Sent.Add((email, digits, language));
            }

            return Task.FromResult(!IsBroken);
        }
    }
}
