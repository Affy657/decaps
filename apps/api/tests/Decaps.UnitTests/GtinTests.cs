using AwesomeAssertions;
using Decaps.Domain.Beers;

namespace Decaps.UnitTests;

public sealed class GtinTests
{
    [Theory]
    [InlineData("02000000000022")]
    [InlineData("02000000000015")]
    public void Accepts_a_fourteen_digit_code_with_a_valid_check_digit(string candidate)
    {
        var created = Gtin.TryCreate(candidate, out var gtin);

        created.Should().BeTrue();
        gtin.Value.Should().Be(candidate);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("2000000000022")]
    [InlineData("0200000000002A")]
    [InlineData("02000000000023")]
    public void Rejects_anything_else(string? candidate)
    {
        Gtin.TryCreate(candidate, out _).Should().BeFalse();
    }

    [Fact]
    public void Reads_as_its_digits()
    {
        Gtin.TryCreate("02000000000015", out var gtin);

        gtin.ToString().Should().Be("02000000000015");
    }

    [Theory]
    [InlineData("02000000000015", true)]
    [InlineData("00000000000017", false)]
    [InlineData("00200000000004", false)]
    public void Recognizes_the_range_of_the_invented_beers(string candidate, bool expected)
    {
        Gtin.TryCreate(candidate, out var gtin).Should().BeTrue();

        gtin.IsInvented.Should().Be(expected);
    }

    [Theory]
    [InlineData("02000110000042", "02000080000042", true)]
    [InlineData("02000080000042", "02000080000042", false)]
    [InlineData("02000000000022", "02000000000015", false)]
    [InlineData("00000096385074", "00000003385074", false)]
    [InlineData("00000096385074", "02000001385074", false)]
    public void Recognizes_a_code_that_ends_like_another_long_one(string candidate, string other, bool expected)
    {
        Gtin.TryCreate(candidate, out var gtin).Should().BeTrue();
        Gtin.TryCreate(other, out var known).Should().BeTrue();

        gtin.IsSimilarTo(known).Should().Be(expected);
        known.IsSimilarTo(gtin).Should().Be(expected);
    }
}
