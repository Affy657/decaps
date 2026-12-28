using System.Security.Cryptography;
using System.Text;
using AwesomeAssertions;
using Decaps.Domain.Members;
using Decaps.Infrastructure.Members;
using Microsoft.Extensions.Options;

namespace Decaps.Api.IntegrationTests;

public sealed class ReturnCodeEmailSealTests
{
    private static readonly ReturnCodeEmailSeal Seal = new(
        new KeyedHash(Options.Create(new SignInOptions { EmailHashKey = "a key of sixteen" })));

    private readonly ReturnCode _code = ReturnCode.Generate();

    [Fact]
    public void Gives_the_address_back_to_the_holder_of_the_code_only()
    {
        EmailAddress.TryCreate("prenom@gmail.com", out var email);

        var sealedEmail = Seal.Seal(email, _code);
        var openWithAnotherCode = () => Seal.Open(sealedEmail, ReturnCode.Generate());

        Seal.Open(sealedEmail, _code).Should().Be(email);
        Encoding.UTF8.GetString(Convert.FromBase64String(sealedEmail)).Should().NotContain("prenom");
        openWithAnotherCode.Should().Throw<CryptographicException>();
    }

    [Fact]
    public void Fits_the_longest_address_in_the_database()
    {
        EmailAddress.TryCreate($"{new string('ア', 244)}@gmail.com", out var email);
        email.Value.Should().HaveLength(254);

        Seal.Seal(email, _code).Length.Should().BeLessThanOrEqualTo(GoogleReturn.LongestSealedEmail);
    }

    [Fact]
    public void Has_no_address_for_a_return_received_before_it_was_kept() =>
        Seal.Open(sealedEmail: null, _code).Should().BeNull();
}
