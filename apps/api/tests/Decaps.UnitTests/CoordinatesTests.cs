using AwesomeAssertions;
using Decaps.Domain.Breweries;

namespace Decaps.UnitTests;

public sealed class CoordinatesTests
{
    [Theory]
    [InlineData("50.1506, 5.7453", "50.1506, 5.7453")]
    [InlineData("-33.8688,151.2093", "-33.8688, 151.2093")]
    [InlineData(" 50.632974 , 3.0 ", "50.63297, 3")]
    [InlineData("90, -180", "90, -180")]
    public void Reads_what_a_map_gives(string written, string kept) =>
        Coordinates.Read(written)!.Write().Should().Be(kept);

    [Theory]
    [InlineData("")]
    [InlineData("Lille")]
    [InlineData("50.63")]
    [InlineData("50,63, 3,06")]
    [InlineData("90.1, 3")]
    [InlineData("50, 180.1")]
    public void Refuses_what_is_nowhere(string written) =>
        Coordinates.Read(written).Should().BeNull();
}
