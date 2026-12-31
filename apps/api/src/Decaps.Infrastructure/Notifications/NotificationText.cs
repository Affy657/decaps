using System.Text.Json;
using System.Text.Json.Serialization;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;

namespace Decaps.Infrastructure.Notifications;

public sealed record NotificationText(string Title, string Language, string Tag, Uri Navigate)
{
    private const int DeclarativeWebPush = 8030;

    public static NotificationText For(Notification notification, MemberLanguage language, Uri app) => notification switch
    {
        Notification.NewFollower(var follower) => Write(
            language,
            $"{follower.Username.Value} te suit",
            $"{follower.Username.Value} follows you",
            $"follower-{follower.Username.Value}",
            new Uri(app, $"/app/members/{Uri.EscapeDataString(follower.Username.Value)}")),
        Notification.CheerReceived(var member, var beer, var name) => Write(
            language,
            $"{member.Username.Value} a trinqué à ta découverte : {name}",
            $"{member.Username.Value} raised a glass to your new beer: {name}",
            $"cheer-{member.Username.Value}",
            new Uri(app, $"/app/collection/{beer.Value}")),
        Notification.AdditionApproved(var beer, var name) => Write(
            language,
            $"{name} est validée, merci pour ton ajout",
            $"{name} is approved, thanks for adding it",
            $"beer-{beer.Value}",
            new Uri(app, $"/app/collection/{beer.Value}")),
        Notification.PhotoApproved(var beer, var name, IsInCatalog: true, _) => Write(
            language,
            $"Ta photo de {name} est dans le catalogue, merci",
            $"Your photo of {name} is in the catalog, thank you",
            $"beer-{beer.Value}",
            new Uri(app, $"/app/collection/{beer.Value}")),
        Notification.ChangeApproved(var beer, var name, _) => Write(
            language,
            $"Ton info sur {name} est validée, merci",
            $"Your info on {name} is approved, thank you",
            $"beer-{beer.Value}",
            new Uri(app, $"/app/collection/{beer.Value}")),
        Notification.PhotoApproved(var beer, var name, _, _) => Write(
            language,
            $"Ta photo de {name} est validée, merci",
            $"Your photo of {name} is approved, thank you",
            $"beer-{beer.Value}",
            new Uri(app, $"/app/collection/{beer.Value}")),
        Notification.SeveralApproved(_, var count) => Write(
            language,
            $"{count} de tes ajouts sont validés, merci",
            $"{count} of your additions are approved, thank you",
            "approvals",
            new Uri(app, "/app/collection")),
        Notification.BeerReceived(var sender, var beer, var name) => Write(
            language,
            WithName($"{sender.Username.Value} t’envoie une bière", " : ", name),
            WithName($"{sender.Username.Value} sent you a beer", ": ", name),
            $"sent-by-{sender.Username.Value}",
            new Uri(app, $"/app/collection/{beer.Value}")),
        Notification.BeerTasted(var friend, var beer, var name) => Write(
            language,
            $"{friend.Username.Value} a goûté ta bière : {name}",
            $"{friend.Username.Value} tried your beer: {name}",
            $"tasted-by-{friend.Username.Value}",
            new Uri(app, $"/app/collection/{beer.Value}")),
        _ => throw new ArgumentOutOfRangeException(nameof(notification), notification, "It has no text."),
    };

    public string ToJson(int? newCount) => JsonSerializer.Serialize(new Message(
        DeclarativeWebPush,
        newCount,
        new Shown(Title, Language, Tag, Navigate.AbsoluteUri)));

    private static NotificationText Write(
        MemberLanguage language,
        string french,
        string english,
        string tag,
        Uri navigate) =>
        language == MemberLanguage.French
            ? new NotificationText(french, "fr", tag, navigate)
            : new NotificationText(english, "en", tag, navigate);

    private static string WithName(string sentence, string separator, string? name) =>
        name is null ? sentence : sentence + separator + name;

    private sealed record Message(
        [property: JsonPropertyName("web_push")] int Version,
        [property: JsonPropertyName("app_badge"), JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] int? NewCount,
        [property: JsonPropertyName("notification")] Shown Notification);

    private sealed record Shown(
        [property: JsonPropertyName("title")] string Title,
        [property: JsonPropertyName("lang")] string Language,
        [property: JsonPropertyName("tag")] string Tag,
        [property: JsonPropertyName("navigate")] string Navigate);
}
