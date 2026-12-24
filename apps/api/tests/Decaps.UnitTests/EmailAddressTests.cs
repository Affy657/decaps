using AwesomeAssertions;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class EmailAddressTests
{
    [Theory]
    [InlineData("prenom@exemple.fr", "prenom@exemple.fr")]
    [InlineData("  Prenom.Nom+biere@Exemple.FR ", "prenom.nom+biere@exemple.fr")]
    public void Reads_the_same_address_however_it_is_typed(string typed, string expected)
    {
        EmailAddress.TryCreate(typed, out var email).Should().BeTrue();

        email.Value.Should().Be(expected);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("prenom")]
    [InlineData("@exemple.fr")]
    [InlineData("prenom@")]
    [InlineData("prenom@exemple")]
    [InlineData("prenom@.fr")]
    [InlineData("prenom@exemple.")]
    [InlineData("prenom@exemple@autre.fr")]
    [InlineData("pre nom@exemple.fr")]
    [InlineData("prenom@exemple.fr\r\nbcc:autre@exemple.fr")]
    [InlineData("Prenom <prenom@exemple.fr>")]
    [InlineData("prenom@exemple.fr,autre@exemple.fr")]
    public void Rejects_what_is_not_one_address(string? typed)
    {
        EmailAddress.TryCreate(typed, out _).Should().BeFalse();
    }

    [Fact]
    public void Rejects_an_address_longer_than_an_email_can_be()
    {
        EmailAddress.TryCreate($"{new string('a', 243)}@exemple.fr", out _).Should().BeTrue();
        EmailAddress.TryCreate($"{new string('a', 244)}@exemple.fr", out _).Should().BeFalse();
    }

    [Fact]
    public void Stays_out_of_the_logs()
    {
        EmailAddress.TryCreate("prenom@exemple.fr", out var email);

        email.ToString().Should().NotContain("prenom");
    }
}
