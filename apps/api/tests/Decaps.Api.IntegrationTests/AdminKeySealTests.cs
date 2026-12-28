using System.Security.Cryptography;
using AwesomeAssertions;
using Decaps.Domain.Members;
using Decaps.Infrastructure.Members;
using Microsoft.Extensions.Options;

namespace Decaps.Api.IntegrationTests;

public sealed class AdminKeySealTests
{
    private static readonly EmailHash Admin = new("admin");

    private readonly AdminKeySeal _seal = SealWith("a key of sixteen");
    private readonly AuthenticatorSecret _secret = AuthenticatorSecret.Generate();

    [Fact]
    public void Gives_the_secret_back_to_the_same_admin_with_the_same_key_only()
    {
        var sealedSecret = _seal.Seal(_secret, Admin);
        var openForAnother = () => _seal.Open(sealedSecret, new EmailHash("other"));
        var openWithAnotherKey = () => SealWith("another key of sixteen").Open(sealedSecret, Admin);

        _seal.Open(sealedSecret, Admin).ToBase32().Should().Be(_secret.ToBase32());
        openForAnother.Should().Throw<CryptographicException>();
        openWithAnotherKey.Should().Throw<CryptographicException>();
    }

    [Fact]
    public void Hashes_a_recovery_code_for_one_admin()
    {
        var code = RecoveryCode.Generate();

        _seal.Hash(code, Admin).Should().Be(_seal.Hash(code, Admin)).And.HaveLength(64).And.NotContain(code.Value);
        _seal.Hash(code, Admin).Should().NotBe(_seal.Hash(code, new EmailHash("other")));
    }

    private static AdminKeySeal SealWith(string key) =>
        new(new KeyedHash(Options.Create(new SignInOptions { EmailHashKey = key })));
}
