using System.Globalization;

namespace Decaps.Domain.Breweries;

public sealed record Coordinates
{
    public const int Digits = 8;
    public const int Decimals = 5;

    private const decimal Pole = 90;
    private const decimal HalfTurn = 180;

    private Coordinates()
    {
    }

    public required decimal Latitude { get; init; }

    public required decimal Longitude { get; init; }

    public static Coordinates? Of(decimal latitude, decimal longitude) =>
        Math.Abs(latitude) <= Pole && Math.Abs(longitude) <= HalfTurn
            ? new Coordinates
            {
                Latitude = decimal.Round(latitude, Decimals),
                Longitude = decimal.Round(longitude, Decimals),
            }
            : null;

    public static Coordinates? Read(string written) =>
        written.Split(',') is [var latitude, var longitude]
        && TryReadDegrees(latitude, out var north)
        && TryReadDegrees(longitude, out var east)
            ? Of(north, east)
            : null;

    public string Write() => string.Create(CultureInfo.InvariantCulture, $"{Latitude:0.#####}, {Longitude:0.#####}");

    private static bool TryReadDegrees(string written, out decimal degrees) =>
        decimal.TryParse(
            written,
            NumberStyles.AllowLeadingSign
                | NumberStyles.AllowDecimalPoint
                | NumberStyles.AllowLeadingWhite
                | NumberStyles.AllowTrailingWhite,
            CultureInfo.InvariantCulture,
            out degrees);
}
