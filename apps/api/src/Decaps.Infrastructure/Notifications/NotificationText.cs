using System.Text.Json;
using System.Text.Json.Serialization;
using Decaps.Application.Notifications;
using Decaps.Domain.Members;

namespace Decaps.Infrastructure.Notifications;

public sealed record NotificationText(string Title, string Language, string Tag, Uri Navigate)
{
    private const int DeclarativeWebPush = 8030;

    public static NotificationText For(Notification notification, MemberLanguage language, Uri app)
    {
        var isFrench = language == MemberLanguage.French;
        return notification switch
        {
            Notification.NewFollower(var follower) => new NotificationText(
                isFrench ? $"{follower.Value} te suit" : $"{follower.Value} follows you",
                isFrench ? "fr" : "en",
                $"follower-{follower.Value}",
                new Uri(app, $"/app/members/{Uri.EscapeDataString(follower.Value)}")),
            Notification.AdditionApproved(var beer, var name) => new NotificationText(
                isFrench ? $"{name} est validée, merci pour ton ajout" : $"{name} is approved, thanks for adding it",
                isFrench ? "fr" : "en",
                $"beer-{beer.Value}",
                new Uri(app, $"/app/collection/{beer.Value}")),
            Notification.BeerReceived(var sender, var beer, var name) => new NotificationText(
                isFrench
                    ? WithName($"{sender.Value} t’envoie une bière", " : ", name)
                    : WithName($"{sender.Value} sent you a beer", ": ", name),
                isFrench ? "fr" : "en",
                $"sent-by-{sender.Value}",
                new Uri(app, $"/app/collection/{beer.Value}")),
            Notification.BeerTasted(var friend, var name) => new NotificationText(
                isFrench ? $"{friend.Value} a goûté ta bière : {name}" : $"{friend.Value} tried your beer: {name}",
                isFrench ? "fr" : "en",
                $"tasted-by-{friend.Value}",
                new Uri(app, "/app/activity")),
            _ => throw new ArgumentOutOfRangeException(nameof(notification), notification, "It has no text."),
        };
    }

    public string ToJson() => JsonSerializer.Serialize(new Message(
        DeclarativeWebPush,
        new Shown(Title, Language, Tag, Navigate.AbsoluteUri)));

    private static string WithName(string sentence, string separator, string? name) =>
        name is null ? sentence : sentence + separator + name;

    private sealed record Message(
        [property: JsonPropertyName("web_push")] int Version,
        [property: JsonPropertyName("notification")] Shown Notification);

    private sealed record Shown(
        [property: JsonPropertyName("title")] string Title,
        [property: JsonPropertyName("lang")] string Language,
        [property: JsonPropertyName("tag")] string Tag,
        [property: JsonPropertyName("navigate")] string Navigate);
}
