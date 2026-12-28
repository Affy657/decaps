using AwesomeAssertions;
using Decaps.Application.Members;
using Decaps.Domain.Assistants;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class SecondCheckTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 28, 20, 0, 0, TimeSpan.Zero);

    private readonly Member _admin = SampleMembers.Of("Adrien", new EmailHash("adrien"));
    private readonly SessionToken _phone = SessionToken.Generate();
    private readonly SessionToken _computer = SessionToken.Generate();
    private readonly InMemoryAccounts _accounts;
    private readonly InMemoryAdminKeys _keys = new();
    private readonly InMemoryAssistantAccesses _assistants = new();

    public SecondCheckTests()
    {
        _accounts = new InMemoryAccounts
        {
            Members = { _admin },
            Sessions =
            {
                Session.Open(_admin.Id, _phone, Now.AddDays(1)),
                Session.Open(_admin.Id, _computer, Now.AddDays(1)),
            },
        };
    }

    [Fact]
    public async Task Opens_the_admin_on_the_device_that_set_it_up_and_gives_its_recovery_codes()
    {
        (await ReadAsync()).Should().Be(new AdminKeyState(IsSetUp: false, RecoveryCodesLeft: 0));

        var (_, confirmation) = await SetUpAsync();

        confirmation.RecoveryCodes.Should().HaveCount(10).And.OnlyHaveUniqueItems();
        (await ReadAsync()).Should().Be(new AdminKeyState(IsSetUp: true, RecoveryCodesLeft: 10));
        ProofOf(_phone).Should().Be(AdminProof.Recent);
        ProofOf(_computer).Should().Be(AdminProof.None);
    }

    [Fact]
    public async Task Opens_another_device_with_the_next_code_of_the_app()
    {
        var (secret, _) = await SetUpAsync();
        var later = Now.AddMinutes(1);

        (await ProveAsync(_computer, secret.CodeAt(later).Value, later)).Should().Be(SecondCheckAnswer.Right);

        ProofOf(_computer).Should().Be(AdminProof.Recent);
    }

    [Fact]
    public async Task Lets_a_recovery_code_replace_the_lost_phone()
    {
        var (_, confirmation) = await SetUpAsync();
        var later = Now.AddMinutes(1);

        (await ProveAsync(_computer, confirmation.RecoveryCodes[0].Value, later)).Should().Be(SecondCheckAnswer.Right);
        (await ReadAsync()).RecoveryCodesLeft.Should().Be(9);
        var (_, replaced) = await SetUpAsync(_computer, later, AdminProof.Recent);

        replaced.Answer.Should().Be(SecondCheckAnswer.Right);
        (await ReadAsync()).RecoveryCodesLeft.Should().Be(10);
        ProofOf(_phone).Should().Be(AdminProof.None);
        (await ProveAsync(_phone, confirmation.RecoveryCodes[1].Value, later)).Should().Be(SecondCheckAnswer.WrongCode);
    }

    [Fact]
    public async Task Closes_the_access_of_the_assistant_when_the_key_changes()
    {
        await SetUpAsync();
        await _assistants.ReplaceAsync(
            AssistantAccess.Approve(
                _admin.Id,
                "https://claude.ai/oauth/client",
                SampleChallenge.Challenge,
                AssistantSecret.Generate(),
                Now),
            TestContext.Current.CancellationToken);

        (await ProveAsync(_computer, "12345", Now)).Should().Be(SecondCheckAnswer.WrongCode);
        _assistants.All.Should().ContainSingle();
        await SetUpAsync(_computer, Now.AddMinutes(1), AdminProof.Recent);

        _assistants.All.Should().BeEmpty();
    }

    [Fact]
    public async Task Refuses_another_app_without_a_recent_proof()
    {
        await SetUpAsync();

        var proposed = await CheckAt(Now).ProposeAsync(_admin.Id, AdminProof.Open, TestContext.Current.CancellationToken);

        proposed.Should().BeNull();
    }

    [Fact]
    public async Task Gives_other_recovery_codes_when_the_same_confirmation_is_sent_again()
    {
        var (secret, first) = await SetUpAsync();

        var again = await ConfirmAsync(_phone, AdminProof.Recent, secret.CodeAt(Now).Value, Now);

        again.Answer.Should().Be(SecondCheckAnswer.Right);
        again.RecoveryCodes.Should().HaveCount(10).And.NotIntersectWith(first.RecoveryCodes);
        ProofOf(_phone).Should().Be(AdminProof.Recent);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("12345")]
    [InlineData("AAAAA-AAAAA")]
    public async Task Refuses_a_code_that_is_not_the_right_one(string? typed)
    {
        (await ProveAsync(_computer, typed, Now)).Should().Be(SecondCheckAnswer.WrongCode);
        await SetUpAsync();

        (await ProveAsync(_computer, typed, Now)).Should().Be(SecondCheckAnswer.WrongCode);
        ProofOf(_computer).Should().Be(AdminProof.None);
    }

    [Theory]
    [InlineData("12345")]
    [InlineData("123456")]
    public async Task Confirms_nothing_before_an_app_is_proposed(string typed)
    {
        var confirmation = await ConfirmAsync(_phone, AdminProof.None, typed, Now);

        confirmation.Answer.Should().Be(SecondCheckAnswer.WrongCode);
        confirmation.RecoveryCodes.Should().BeEmpty();
        ProofOf(_phone).Should().Be(AdminProof.None);
    }

    private Task<(AuthenticatorSecret Secret, KeyConfirmation Confirmation)> SetUpAsync() =>
        SetUpAsync(_phone, Now, AdminProof.None);

    private async Task<(AuthenticatorSecret Secret, KeyConfirmation Confirmation)> SetUpAsync(
        SessionToken token,
        DateTimeOffset now,
        AdminProof proof)
    {
        var proposed = await CheckAt(now).ProposeAsync(_admin.Id, proof, TestContext.Current.CancellationToken);
        var secret = proposed!.Secret;
        return (secret, await ConfirmAsync(token, proof, secret.CodeAt(now).Value, now));
    }

    private Task<KeyConfirmation> ConfirmAsync(
        SessionToken token,
        AdminProof proof,
        string typed,
        DateTimeOffset now) =>
        CheckAt(now).ConfirmAsync(_admin.Id, token, proof, typed, TestContext.Current.CancellationToken);

    private Task<SecondCheckAnswer> ProveAsync(SessionToken token, string? typed, DateTimeOffset now) =>
        CheckAt(now).ProveAsync(_admin.Id, token, typed, TestContext.Current.CancellationToken);

    private Task<AdminKeyState> ReadAsync() =>
        CheckAt(Now).ReadAsync(_admin.Id, TestContext.Current.CancellationToken);

    private SecondCheck CheckAt(DateTimeOffset now) =>
        new(_accounts, _keys, _keys, _accounts, _assistants, new FixedTime(now));

    private AdminProof ProofOf(SessionToken token) =>
        _accounts.Sessions.Single(session => session.TokenHash == token.Hash()).AdminProofAt(Now.AddMinutes(1));
}
