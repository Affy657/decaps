using System.Security.Cryptography;

namespace Decaps.Domain.Members;

public readonly record struct RecoveryCode
{
    public const int CountPerKey = 10;

    private const int HalfLength = 5;
    private const string Letters = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

    private RecoveryCode(string letters) => Value = $"{letters[..HalfLength]}-{letters[HalfLength..]}";

    public string Value { get; }

    public static RecoveryCode Generate() => new(RandomNumberGenerator.GetString(Letters, 2 * HalfLength));

    public static bool TryCreate(string? candidate, out RecoveryCode code)
    {
        var letters = string.Concat((candidate ?? string.Empty).Where(letter => letter is not ('-' or ' '))).ToUpperInvariant();
        var isValid = letters.Length == 2 * HalfLength && letters.All(letter => Letters.Contains(letter, StringComparison.Ordinal));
        code = isValid ? new RecoveryCode(letters) : default;
        return isValid;
    }

    public override string ToString() => nameof(RecoveryCode);
}
