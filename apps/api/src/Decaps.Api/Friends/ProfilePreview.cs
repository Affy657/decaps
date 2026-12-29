using Decaps.Application.Friends;
using Decaps.Domain.Members;

namespace Decaps.Api.Friends;

public static class ProfilePreview
{
    private const string LettersThatTakeAnApostrophe = "aeiouàáâãäåæèéêëìíîïòóôõöøœùúûü";
    private const string FrenchPromise = "Scanne tes bières et compare ta collection à la sienne.";
    private const string EnglishPromise = "Scan your beers and compare your collection with theirs.";

    public static LinkPreview For(PublicProfile profile, Uri app)
    {
        var name = profile.Username.Value;
        var (title, description) = profile switch
        {
            { Language: MemberLanguage.French, BeerCount: 0 } => (
                FrenchTitle(name),
                FrenchPromise),
            { Language: MemberLanguage.French } => (
                FrenchTitle(name),
                $"{Count(profile.BeerCount, "bière")}, {Count(profile.FormatCount, "format")}. Et toi ?"),
            { BeerCount: 0 } => (
                EnglishTitle(name),
                EnglishPromise),
            _ => (
                EnglishTitle(name),
                $"{Count(profile.BeerCount, "beer")}, {Count(profile.FormatCount, "format")}. What about you?"),
        };
        return new LinkPreview("profile", title, description, new Uri(app, $"/{name}"));
    }

    public static LinkPreview ForInvitation(PublicProfile profile, string invitation, Uri app)
    {
        var name = profile.Username.Value;
        var (title, description) = profile.Language == MemberLanguage.French
            ? ($"{name} t'invite sur Décaps'", FrenchPromise)
            : ($"{name} invites you to Décaps'", EnglishPromise);
        return new LinkPreview(
            "profile",
            title,
            description,
            new Uri(app, $"/{name}?invitation={Uri.EscapeDataString(invitation)}"));
    }

    private static string FrenchTitle(string name) =>
        LettersThatTakeAnApostrophe.Contains(char.ToLowerInvariant(name[0]), StringComparison.Ordinal)
            ? $"La collection d'{name}"
            : $"La collection de {name}";

    private static string EnglishTitle(string name) => $"{name}'s collection";

    private static string Count(int count, string singular) => count == 1 ? $"1 {singular}" : $"{count} {singular}s";
}
