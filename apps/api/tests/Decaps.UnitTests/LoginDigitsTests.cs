using AwesomeAssertions;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class LoginDigitsTests
{
    [Theory]
    [InlineData("012345")]
    [InlineData(" 012 345 ")]
    public void Reads_six_digits_pasted_with_spaces(string typed)
    {
        LoginDigits.TryCreate(typed, out var digits).Should().BeTrue();

        digits.Value.Should().Be("012345");
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("12345")]
    [InlineData("1234567")]
    [InlineData("12345a")]
    [InlineData("١٢٣٤٥٦")]
    public void Rejects_anything_else(string? typed)
    {
        LoginDigits.TryCreate(typed, out _).Should().BeFalse();
    }

    [Fact]
    public void Generates_six_digits_that_change()
    {
        var generated = Enumerable.Range(0, 200).Select(_ => LoginDigits.Generate().Value).ToList();

        generated.Should().OnlyContain(value => value.Length == 6 && value.All(char.IsAsciiDigit));
        generated.Distinct().Should().HaveCountGreaterThan(190);
    }

    [Fact]
    public void Stay_out_of_the_logs()
    {
        LoginDigits.TryCreate("012345", out var digits);

        digits.ToString().Should().NotContain("012345");
    }
}
