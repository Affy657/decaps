using Decaps.Domain.Breweries;

namespace Decaps.Api.Breweries;

public sealed record CoordinatesBody(decimal Latitude, decimal Longitude)
{
    public static CoordinatesBody? From(Coordinates? coordinates) =>
        coordinates is null ? null : new CoordinatesBody(coordinates.Latitude, coordinates.Longitude);

    public Coordinates? ToCoordinates() => Coordinates.Of(Latitude, Longitude);
}
