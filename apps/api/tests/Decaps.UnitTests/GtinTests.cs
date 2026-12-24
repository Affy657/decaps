using AwesomeAssertions;
using Decaps.Domain.Beers;

namespace Decaps.UnitTests;

public sealed class GtinTests
{
    [Theory]
    [InlineData("03324020003504")]
    [InlineData("05410228142218")]
    public void Accepts_a_fourteen_digit_code_with_a_valid_check_digit(string candidate)
    {
        var created = Gtin.TryCreate(candidate, out var gtin);

        created.Should().BeTrue();
        gtin.Value.Should().Be(candidate);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("3324020003504")]
    [InlineData("0332402000350A")]
    [InlineData("03324020003505")]
    public void Rejects_anything_else(string? candidate)
    {
        Gtin.TryCreate(candidate, out _).Should().BeFalse();
    }

    [Fact]
    public void Reads_as_its_digits()
    {
        Gtin.TryCreate("05410228142218", out var gtin);

        gtin.ToString().Should().Be("05410228142218");
    }
}
