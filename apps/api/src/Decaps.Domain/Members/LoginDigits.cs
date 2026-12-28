using System.Globalization;
using System.Security.Cryptography;

namespace Decaps.Domain.Members;

public readonly record struct LoginDigits
{
    private const int Length = 6;
    private const int Combinations = 1_000_000;

    private LoginDigits(string value) => Value = value;

    public string Value { get; }

    public static LoginDigits Generate() => EndOf(RandomNumberGenerator.GetInt32(Combinations));

    public static bool TryCreate(string? candidate, out LoginDigits digits)
    {
        digits = default;
        var compact = candidate?.Replace(" ", string.Empty, StringComparison.Ordinal);
        if (compact is not { Length: Length } || !compact.All(char.IsAsciiDigit))
        {
            return false;
        }

        digits = new LoginDigits(compact);
        return true;
    }

    internal static LoginDigits EndOf(int number) =>
        new((number % Combinations).ToString($"D{Length}", CultureInfo.InvariantCulture));

    public override string ToString() => nameof(LoginDigits);
}
