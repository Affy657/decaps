namespace Decaps.Domain.Beers;

public readonly record struct Gtin
{
    public const int RightHalfLength = 6;

    private const int DigitCount = 14;
    private const string InventedPrefix = "02";
    private const string ShortPrefix = "000000";

    private Gtin(string value) => Value = value;

    public string Value { get; }

    public bool IsInvented => Value.StartsWith(InventedPrefix, StringComparison.Ordinal);

    public string RightHalf => Value[^RightHalfLength..];

    private bool IsShort => Value.StartsWith(ShortPrefix, StringComparison.Ordinal);

    public bool IsSimilarTo(Gtin other) =>
        this != other && !IsShort && !other.IsShort && RightHalf == other.RightHalf;

    public static bool TryCreate(string? candidate, out Gtin gtin)
    {
        gtin = default;
        if (candidate is not { Length: DigitCount } || !candidate.All(char.IsAsciiDigit) || !HasValidCheckDigit(candidate))
        {
            return false;
        }

        gtin = new Gtin(candidate);
        return true;
    }

    public override string ToString() => Value;

    private static bool HasValidCheckDigit(string digits)
    {
        var sum = digits[..^1]
            .Select((digit, index) => (digit - '0') * (index % 2 == 0 ? 3 : 1))
            .Sum();
        return (10 - (sum % 10)) % 10 == digits[^1] - '0';
    }
}
