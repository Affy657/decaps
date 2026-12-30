using AwesomeAssertions;
using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class CreatePasskeyTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 30, 20, 0, 0, TimeSpan.Zero);
    private static readonly SignInDevice Pixel = new(DeviceSystem.Android, Browser.Chrome);

    private readonly InMemoryAccounts _accounts = new();
    private readonly InMemoryPasskeys _passkeys = new();
    private readonly Member _member = SampleMembers.Of("Adrien", new EmailHash("adrien"));

    public CreatePasskeyTests() => _accounts.Members.Add(_member);

    [Fact]
    public async Task Tells_the_phone_whose_passkey_it_is_and_which_ones_exist()
    {
        _passkeys.Passkeys.Add(SamplePasskeys.Of(_member.Id, "first", Now));
        _passkeys.Passkeys.Add(SamplePasskeys.Of(new MemberId(Guid.CreateVersion7()), "of someone else", Now));

        var creation = await StartAsync();

        creation.Should().NotBeNull();
        creation.MemberHandle.Should().Be(_passkeys.HandleOf(_member.Id));
        creation.Username.Should().Be(_member.Username);
        creation.KnownCredentials.Should().Equal(SamplePasskeys.Id("first"));
    }

    [Fact]
    public async Task Keeps_the_passkey_with_the_phone_that_created_it()
    {
        (await CreateAsync("new", await ChallengeAsync(), Now)).Should().Be(PasskeyCreation.Created);

        var kept = _passkeys.Passkeys.Should().ContainSingle().Subject;
        kept.MemberId.Should().Be(_member.Id);
        kept.CredentialId.Should().Be(SamplePasskeys.Id("new"));
        kept.System.Should().Be(DeviceSystem.Android);
    }

    [Theory]
    [InlineData(299, PasskeyCreation.Created)]
    [InlineData(300, PasskeyCreation.Refused)]
    public async Task Leaves_five_minutes_to_answer(int seconds, PasskeyCreation expected) =>
        (await CreateAsync("new", await ChallengeAsync(), Now.AddSeconds(seconds))).Should().Be(expected);

    [Fact]
    public async Task Refuses_the_challenge_of_someone_else_or_of_a_sign_in()
    {
        (await CreateAsync("a", _passkeys.Seal("handle of someone else", Now), Now))
            .Should().Be(PasskeyCreation.Refused);
        (await CreateAsync("b", _passkeys.Seal(null, Now), Now)).Should().Be(PasskeyCreation.Refused);
        (await CreateAsync("c", "made up", Now)).Should().Be(PasskeyCreation.Refused);
        _passkeys.Passkeys.Should().BeEmpty();
    }

    [Fact]
    public async Task Refuses_a_forged_answer_and_a_passkey_already_kept()
    {
        await CreateAsync("same", await ChallengeAsync(), Now);
        (await CreateAsync("same", await ChallengeAsync(), Now)).Should().Be(PasskeyCreation.Refused);

        _passkeys.IsForged = true;
        (await CreateAsync("other", await ChallengeAsync(), Now)).Should().Be(PasskeyCreation.Refused);
    }

    [Fact]
    public async Task Stops_at_ten_passkeys()
    {
        var challenge = await ChallengeAsync();
        for (var number = 0; number < Passkey.MostPerMember; number++)
        {
            _passkeys.Passkeys.Add(SamplePasskeys.Of(_member.Id, $"{number}", Now));
        }

        (await StartAsync()).Should().BeNull();
        (await CreateAsync("eleventh", challenge, Now)).Should().Be(PasskeyCreation.TooMany);
        _passkeys.Passkeys.Should().HaveCount(10);
    }

    private async Task<string> ChallengeAsync() => (await StartAsync())!.Challenge;

    private Task<NewPasskey?> StartAsync() => UseCase(Now).StartAsync(_member.Id, TestContext.Current.CancellationToken);

    private Task<PasskeyCreation> CreateAsync(string credential, string challenge, DateTimeOffset now) =>
        UseCase(now).FinishAsync(
            _member.Id,
            new CreatedPasskey(SamplePasskeys.Id(credential), challenge, "attestation"),
            Pixel,
            TestContext.Current.CancellationToken);

    private CreatePasskey UseCase(DateTimeOffset now) =>
        new(_accounts, _passkeys, _passkeys, _passkeys, new FixedTime(now));
}
