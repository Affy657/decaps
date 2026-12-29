using System.Globalization;
using Decaps.Domain.Beers;

namespace Decaps.Tests;

internal static class SampleCodes
{
    private const long FirstBody = 2_900_000_000_000;

    private static long _last;

    public static Gtin Of(string digits) =>
        Gtin.TryCreate(digits, out var code) ? code : throw new ArgumentException($"Invalid code: {digits}", nameof(digits));

    public static Gtin SimilarTo(Gtin code) => Enumerable.Range(0, 100)
        .Select(start => $"03{start:D6}{code.RightHalf}")
        .Where(digits => Gtin.TryCreate(digits, out _))
        .Select(Of)
        .First();

    public static Gtin Next()
    {
        var body = (FirstBody + Interlocked.Increment(ref _last)).ToString("D13", CultureInfo.InvariantCulture);
        return Of(Enumerable.Range(0, 10).Select(check => $"{body}{check}").First(digits => Gtin.TryCreate(digits, out _)));
    }
}
