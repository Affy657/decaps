using AwesomeAssertions;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class PasskeyTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 30, 23, 30, 0, TimeSpan.Zero);
    private static readonly MemberId Owner = new(Guid.CreateVersion7(Now));

    [Fact]
    public void Remembers_what_created_it_and_is_not_used_yet()
    {
        var iphone = new SignInDevice(DeviceSystem.Iphone, Browser.Safari);

        var passkey = Passkey.Create(Owner, SamplePasskeys.Credential("a"), iphone, Now);

        passkey.MemberId.Should().Be(Owner);
        passkey.CredentialId.Should().Be(SamplePasskeys.Id("a"));
        passkey.PublicKey.Should().Be("public key");
        passkey.Manager.Should().Be(PasskeyManager.ICloudKeychain);
        passkey.System.Should().Be(DeviceSystem.Iphone);
        passkey.Browser.Should().Be(Browser.Safari);
        passkey.CreatedAt.Should().Be(Now);
        passkey.LastUsedOn.Should().BeNull();
    }

    [Fact]
    public void Keeps_the_day_of_its_last_use()
    {
        var passkey = SamplePasskeys.Of(Owner, "a", Now);

        passkey.TryUse(Now, signCount: 3, Now.AddHours(1)).Should().BeTrue();

        passkey.LastUsedOn.Should().Be(new DateOnly(2026, 12, 31));
        passkey.SignCount.Should().Be(3);
    }

    [Fact]
    public void Answers_a_challenge_only_once()
    {
        var passkey = SamplePasskeys.Of(Owner, "a", Now);
        passkey.TryUse(Now, signCount: 0, Now).Should().BeTrue();

        passkey.TryUse(Now, signCount: 0, Now.AddSeconds(1)).Should().BeFalse();
        passkey.TryUse(Now.AddSeconds(-1), signCount: 0, Now.AddSeconds(1)).Should().BeFalse();
        passkey.TryUse(Now.AddSeconds(1), signCount: 0, Now.AddSeconds(2)).Should().BeTrue();
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("a+b/")]
    [InlineData("a\0bc")]
    public void Refuses_a_credential_that_no_phone_can_give(string? text) =>
        CredentialId.TryCreate(text, out _).Should().BeFalse();

    [Fact]
    public void Reads_a_credential_as_long_as_the_standard_allows()
    {
        CredentialId.TryCreate(CredentialId.Of(new byte[1023]).Value, out var longest).Should().BeTrue();

        longest.Value.Should().HaveLength(CredentialId.MaximumLength);
        CredentialId.TryCreate(CredentialId.Of(new byte[1024]).Value, out _).Should().BeFalse();
    }

    [Theory]
    [InlineData("fbfc3007-154e-4ecc-8c0b-6e020557d7bd", PasskeyManager.ICloudKeychain)]
    [InlineData("ea9b8d66-4d01-1d21-3ce4-b6b48cb575d4", PasskeyManager.GooglePasswordManager)]
    [InlineData("08987058-cadc-4b81-b6e1-30de50dcbe96", PasskeyManager.WindowsHello)]
    [InlineData("bada5566-a7aa-401f-bd96-45619a55120d", PasskeyManager.OnePassword)]
    [InlineData("00000000-0000-0000-0000-000000000000", null)]
    public void Names_the_managers_that_it_knows(string mark, PasskeyManager? expected) =>
        PasskeyManagers.Named(Guid.Parse(mark)).Should().Be(expected);
}
