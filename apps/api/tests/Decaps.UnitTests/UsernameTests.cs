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
    [InlineData("breweries", true)]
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
    [InlineData("Decaps", true)]
    [InlineData("D3c4ps", true)]
    [InlineData("Décaps_Officiel", true)]
    [InlineData("SUPPORT", true)]
    [InlineData("support-2", true)]
    [InlineData("Modérateur", true)]
    [InlineData("admin63", true)]
    [InlineData("5écurité", true)]
    [InlineData("Équipe-Décaps", true)]
    [InlineData("app", true)]
    [InlineData("sw.js", true)]
    [InlineData("Décapsuleur", false)]
    [InlineData("Supporter", false)]
    [InlineData("Claude", false)]
    [InlineData("Adrien", false)]
    [InlineData("12345", false)]
    public void Reserves_the_names_that_would_pass_for_the_app(string candidate, bool isReserved)
    {
        Username.TryCreate(candidate, out var username).Should().BeTrue();

        username.IsReserved.Should().Be(isReserved);
    }

    [Theory]
    [InlineData("jean", true)]
    [InlineData("jean.luc", true)]
    [InlineData("jean-", true)]
    [InlineData("jean.", false)]
    [InlineData("jean..", false)]
    [InlineData("a", false)]
    public void Lets_nobody_choose_a_name_whose_link_would_lose_its_end(string candidate, bool isAllowed)
    {
        Username.TryChoose(candidate, out var username).Should().Be(isAllowed);

        username.Value.Should().Be(isAllowed ? candidate : null);
    }

    [Fact]
    public void Still_reads_a_name_that_was_chosen_before_with_a_dot_at_its_end()
    {
        Username.TryCreate("jean.", out var username).Should().BeTrue();

        username.Value.Should().Be("jean.");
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
