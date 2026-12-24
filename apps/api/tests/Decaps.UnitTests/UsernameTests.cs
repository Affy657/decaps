using AwesomeAssertions;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class UsernameTests
{
    [Theory]
    [InlineData("Al")]
    [InlineData("adrien")]
    [InlineData("Éloïse")]
    [InlineData("jean-luc_63.b")]
    [InlineData("12345678901234567890")]
    public void Accepts_a_name_that_fits_in_an_address(string candidate)
    {
        var created = Username.TryCreate(candidate, out var username);

        created.Should().BeTrue();
        username.Value.Should().Be(candidate);
        username.ToString().Should().Be(candidate);
    }

    [Theory]
    [InlineData("App", true)]
    [InlineData("legal", true)]
    [InlineData("admin", true)]
    [InlineData("profiles", true)]
    [InlineData("apple-touch-icon.png", true)]
    [InlineData("registerSW.js", true)]
    [InlineData("favicon.ICO", true)]
    [InlineData("wp-login.php", true)]
    [InlineData("application", false)]
    [InlineData("jean.luc", false)]
    public void Knows_the_addresses_the_app_keeps_for_itself(string candidate, bool isKept)
    {
        Username.TryCreate(candidate, out var username);

        username.IsAddressOfTheApp.Should().Be(isKept);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("a")]
    [InlineData("123456789012345678901")]
    [InlineData("jean luc")]
    [InlineData("jean/luc")]
    [InlineData(".jean")]
    [InlineData("-jean")]
    [InlineData("аdrien")]
    [InlineData("ＡＢ")]
    [InlineData("🍺🍺")]
    public void Rejects_anything_else(string? candidate)
    {
        Username.TryCreate(candidate, out _).Should().BeFalse();
    }
}
