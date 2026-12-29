using AwesomeAssertions;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class AdminKeyTests
{
    private const string Hidden = "sealed";
    private static readonly DateTimeOffset Now = new(2026, 12, 28, 20, 0, 0, TimeSpan.Zero);
    private static readonly TimeSpan OneCode = TimeSpan.FromSeconds(30);
    private static readonly string[] RecoveryHashes = ["first", "second"];

    private readonly AuthenticatorSecret _secret = AuthenticatorSecret.Generate();
    private readonly AdminKey _key = AdminKey.For(new EmailHash("adrien"));

    [Fact]
    public void Is_set_up_once_a_code_of_the_app_confirms_it()
    {
        _key.TryPropose(Hidden, AdminProof.None).Should().BeTrue();
        _key.IsSetUp.Should().BeFalse();

        _key.Confirm(_secret, WrongCodeAt(Now), RecoveryHashes, AdminProof.None, Now).Should().Be(SecondCheckAnswer.WrongCode);
        _key.IsSetUp.Should().BeFalse();

        _key.Confirm(_secret, _secret.CodeAt(Now), RecoveryHashes, AdminProof.None, Now).Should().Be(SecondCheckAnswer.Right);
        _key.IsSetUp.Should().BeTrue();
        _key.SealedSecret.Should().Be(Hidden);
        _key.SealedProposal.Should().BeNull();
        _key.RecoveryCodeHashes.Should().Equal(RecoveryHashes);
    }

    [Theory]
    [InlineData(AdminProof.None)]
    [InlineData(AdminProof.Open)]
    public void Refuses_another_app_without_a_recent_proof(AdminProof proof)
    {
        SetUp();

        _key.TryPropose("other", proof).Should().BeFalse();

        _key.SealedProposal.Should().BeNull();
    }

    [Fact]
    public void Keeps_the_former_app_until_the_new_one_is_confirmed()
    {
        SetUp();

        _key.TryPropose("other", AdminProof.Recent).Should().BeTrue();

        _key.SealedSecret.Should().Be(Hidden);
        _key.Prove(_secret, _secret.CodeAt(Now + OneCode), Now + OneCode).Should().Be(SecondCheckAnswer.Right);
    }

    [Theory]
    [InlineData(AdminProof.None)]
    [InlineData(AdminProof.Open)]
    public void Keeps_the_former_app_when_the_proof_is_too_old_to_confirm_the_new_one(AdminProof proof)
    {
        SetUp();
        _key.TryPropose("other", AdminProof.Recent).Should().BeTrue();
        var other = AuthenticatorSecret.Generate();

        _key.Confirm(other, other.CodeAt(Now), ["third"], proof, Now).Should().Be(SecondCheckAnswer.ProofNeeded);

        _key.SealedSecret.Should().Be(Hidden);
        _key.RecoveryCodeHashes.Should().Equal(RecoveryHashes);
    }

    [Fact]
    public void Gives_other_recovery_codes_when_the_first_ones_never_arrived()
    {
        SetUp();

        _key.Confirm(_secret, _secret.CodeAt(Now - OneCode), ["third"], AdminProof.Recent, Now)
            .Should().Be(SecondCheckAnswer.Right);

        _key.SealedSecret.Should().Be(Hidden);
        _key.RecoveryCodeHashes.Should().Equal("third");
        _key.Prove(_secret, _secret.CodeAt(Now), Now).Should().Be(SecondCheckAnswer.WrongCode);
    }

    [Fact]
    public void Accepts_the_code_just_before_and_just_after_for_a_phone_whose_clock_drifts()
    {
        SetUp();
        var later = Now + (10 * OneCode);

        _key.Prove(_secret, _secret.CodeAt(later - (2 * OneCode)), later).Should().Be(SecondCheckAnswer.WrongCode);
        _key.Prove(_secret, _secret.CodeAt(later - OneCode), later).Should().Be(SecondCheckAnswer.Right);
        _key.Prove(_secret, _secret.CodeAt(later + OneCode), later).Should().Be(SecondCheckAnswer.Right);
        _key.Prove(_secret, _secret.CodeAt(later + (3 * OneCode)), later).Should().Be(SecondCheckAnswer.WrongCode);
    }

    [Fact]
    public void Takes_a_code_only_once()
    {
        SetUp();
        var later = Now + (10 * OneCode);
        var code = _secret.CodeAt(later);

        _key.Prove(_secret, code, later).Should().Be(SecondCheckAnswer.Right);
        _key.Prove(_secret, code, later).Should().Be(SecondCheckAnswer.WrongCode);
        _key.Prove(_secret, _secret.CodeAt(later - OneCode), later).Should().Be(SecondCheckAnswer.WrongCode);
    }

    [Fact]
    public void Takes_each_recovery_code_only_once()
    {
        SetUp();

        _key.ProveByRecovery("first", Now).Should().Be(SecondCheckAnswer.Right);
        _key.ProveByRecovery("first", Now).Should().Be(SecondCheckAnswer.WrongCode);
        _key.RecoveryCodeHashes.Should().Equal("second");
    }

    [Fact]
    public void Refuses_even_the_right_code_for_a_quarter_of_an_hour_after_five_wrong_ones()
    {
        SetUp();
        for (var attempt = 1; attempt < 5; attempt++)
        {
            _key.ProveByRecovery("wrong", Now).Should().Be(SecondCheckAnswer.WrongCode);
        }

        _key.ProveByRecovery("wrong", Now).Should().Be(SecondCheckAnswer.TooManyWrongCodes);

        var almost = Now + TimeSpan.FromMinutes(15) - TimeSpan.FromSeconds(1);
        _key.Prove(_secret, _secret.CodeAt(almost), almost).Should().Be(SecondCheckAnswer.TooManyWrongCodes);
        _key.ProveByRecovery("first", almost).Should().Be(SecondCheckAnswer.TooManyWrongCodes);
        _key.RecoveryCodeHashes.Should().HaveCount(2);

        var after = Now + TimeSpan.FromMinutes(15);
        _key.Prove(_secret, _secret.CodeAt(after), after).Should().Be(SecondCheckAnswer.Right);
    }

    [Fact]
    public void Forgets_the_wrong_codes_after_a_right_one()
    {
        SetUp();
        for (var visit = 1; visit <= 3; visit++)
        {
            var now = Now + (visit * 10 * OneCode);
            for (var attempt = 1; attempt < 5; attempt++)
            {
                _key.ProveByRecovery("wrong", now).Should().Be(SecondCheckAnswer.WrongCode);
            }

            _key.Prove(_secret, _secret.CodeAt(now), now).Should().Be(SecondCheckAnswer.Right);
        }
    }

    private void SetUp()
    {
        _key.TryPropose(Hidden, AdminProof.None).Should().BeTrue();
        _key.Confirm(_secret, _secret.CodeAt(Now), RecoveryHashes, AdminProof.None, Now).Should().Be(SecondCheckAnswer.Right);
    }

    private LoginDigits WrongCodeAt(DateTimeOffset now) => _secret.CodeAt(now + (100 * OneCode));
}
