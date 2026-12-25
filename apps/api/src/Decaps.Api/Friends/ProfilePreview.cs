using Decaps.Application.Friends;
using Decaps.Domain.Members;

namespace Decaps.Api.Friends;

public static class ProfilePreview
{
    private const string LettersThatTakeAnApostrophe = "aeiouàáâãäåæèéêëìíîïòóôõöøœùúûü";

    public static LinkPreview For(PublicProfile profile, Uri app)
    {
        var name = profile.Username.Value;
        var (title, description) = profile switch
        {
            { Language: MemberLanguage.French, BeerCount: 0 } => (
                FrenchTitle(name),
                "Scanne tes bières et compare ta collection à la sienne."),
            { Language: MemberLanguage.French } => (
                FrenchTitle(name),
                $"{Count(profile.BeerCount, "bière")}, {Count(profile.FormatCount, "format")}. Et toi ?"),
            { BeerCount: 0 } => (
                EnglishTitle(name),
                "Scan your beers and compare your collection with theirs."),
            _ => (
                EnglishTitle(name),
                $"{Count(profile.BeerCount, "beer")}, {Count(profile.FormatCount, "format")}. What about you?"),
        };
        return new LinkPreview("profile", title, description, new Uri(app, $"/{name}"));
    }

    private static string FrenchTitle(string name) =>
        LettersThatTakeAnApostrophe.Contains(char.ToLowerInvariant(name[0]), StringComparison.Ordinal)
            ? $"La collection d'{name}"
            : $"La collection de {name}";

    private static string EnglishTitle(string name) => $"{name}'s collection";

    private static string Count(int count, string singular) => count == 1 ? $"1 {singular}" : $"{count} {singular}s";
}
