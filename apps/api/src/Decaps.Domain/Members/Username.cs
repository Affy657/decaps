using System.Collections.Frozen;
using System.Security.Cryptography;

namespace Decaps.Domain.Members;

public readonly record struct Username
{
    public const int MaximumLength = 20;

    private const int MinimumLength = 2;
    private const int NeutralDigits = 6;
    private const string Punctuation = "-_.";
    private const char LastLatinLetter = '\u024F';

    private static readonly FrozenSet<string> AddressesOfTheApp = FrozenSet.Create(
        StringComparer.OrdinalIgnoreCase,
        "admin", "api", "app", "assets", "assistant", "auth", "beers", "breweries", "codes", "design", "health", "legal", "mcp", "me", "members",
        "openapi", "photos", "privacy", "profile-photos", "profiles", "series");

    private static readonly FrozenSet<string> FileExtensions = FrozenSet.Create(
        StringComparer.OrdinalIgnoreCase,
        ".css", ".html", ".ico", ".jpg", ".js", ".json", ".map", ".php", ".png", ".svg", ".txt", ".webmanifest", ".webp", ".xml");

    private Username(string value) => Value = value;

    public string Value { get; }

    public bool IsReserved => IsAddressOfTheApp || ReservedNames.Contain(Value);

    public bool IsAddressOfTheApp =>
        AddressesOfTheApp.Contains(Value) || FileExtensions.Contains(Path.GetExtension(Value));

    public static bool TryCreate(string? candidate, out Username username)
    {
        username = default;
        if (candidate is not { Length: >= MinimumLength and <= MaximumLength }
            || !IsLatinLetterOrDigit(candidate[0])
            || !candidate.All(IsAllowed))
        {
            return false;
        }

        username = new Username(candidate);
        return true;
    }

    public static bool TryChoose(string? candidate, out Username username)
    {
        if (candidate?.EndsWith('.') != true)
        {
            return TryCreate(candidate, out username);
        }

        username = default;
        return false;
    }

    public static Username Neutral(MemberLanguage language)
    {
        var word = language == MemberLanguage.French ? "membre" : "member";
        return new Username($"{word}{RandomNumberGenerator.GetString("0123456789", NeutralDigits)}");
    }

    public override string ToString() => Value;

    private static bool IsAllowed(char character) =>
        IsLatinLetterOrDigit(character) || Punctuation.Contains(character, StringComparison.Ordinal);

    private static bool IsLatinLetterOrDigit(char character) =>
        char.IsAsciiDigit(character) || (character <= LastLatinLetter && char.IsLetter(character));
}
