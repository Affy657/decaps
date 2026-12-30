using System.Collections.Frozen;
using System.Text.RegularExpressions;

namespace Decaps.Domain.Members;

internal static partial class ReservedNames
{
    private static readonly string[] Lookalikes =
    [
        "aàáâãäåāăą4", "cçćĉċč", "eèéêëēĕėęě3", "iìíîïĩīĭįı1", "nñńņň", "oòóôõöøōŏő0", "sśŝşš5", "tţťŧ7", "uùúûüũūŭůűų",
    ];

    private static readonly FrozenDictionary<char, char> PlainLetters = Lookalikes
        .SelectMany(letters => letters, (letters, letter) => (Letter: letter, Plain: letters[0]))
        .ToFrozenDictionary(pair => pair.Letter, pair => pair.Plain);

    public static bool Contain(string name) =>
        NameOfTheApp().IsMatch(LettersOf(name)) || NameOfTheApp().IsMatch(LettersOf(name.Where(char.IsLetter)));

    private static string LettersOf(IEnumerable<char> name) => string.Concat(name
        .Select(char.ToLowerInvariant)
        .Select(letter => PlainLetters.GetValueOrDefault(letter, letter))
        .Where(char.IsAsciiLetter));

    [GeneratedRegex(
        "^(decaps|app|admin|administrateur|administratrice|administrator|administration|support|help|aide|contact"
        + "|modo|moderateur|moderatrice|moderator|moderation|officiel|officielle|official|staff|equipe|team|securite|security)+$",
        RegexOptions.ExplicitCapture)]
    private static partial Regex NameOfTheApp();
}
