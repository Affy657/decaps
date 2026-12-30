using System.Net;
using System.Security.Cryptography;
using Decaps.Application.Notifications;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;
using Decaps.Infrastructure.Web;
using Lib.Net.Http.WebPush;
using Lib.Net.Http.WebPush.Authentication;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Decaps.Infrastructure.Notifications;

public sealed partial class WebPushSender(
    HttpClient http,
    DerivedPushKey key,
    IOptions<WebPageOptions> options,
    ILogger<WebPushSender> logger) : IPushSender
{
    private const int SecondsKept = 24 * 60 * 60;

    private Uri App => options.Value.PublicUrl ?? throw new InvalidOperationException("The address of the app is missing.");

    public async Task<PushOutcome> SendAsync(
        Device device,
        Notification notification,
        MemberLanguage language,
        int? newCount,
        CancellationToken cancellationToken)
    {
        var message = new PushMessage(NotificationText.For(notification, language, App).ToJson(newCount))
        {
            TimeToLive = SecondsKept,
            Urgency = PushMessageUrgency.Normal,
        };
        try
        {
            using var sender = new VapidAuthentication(key.PublicKey, key.PrivateKey)
            {
                Subject = new UriBuilder(App) { Scheme = Uri.UriSchemeHttps }.Uri.AbsoluteUri,
            };
            await new PushServiceClient(http) { AutoRetryAfter = false }.RequestPushMessageDeliveryAsync(
                AddressOf(device),
                message,
                sender,
                VapidAuthenticationScheme.Vapid,
                cancellationToken);
            return PushOutcome.Sent;
        }
        catch (PushServiceClientException refusal)
        {
            LogRefusal(logger, (int)refusal.StatusCode);
            return refusal.StatusCode is HttpStatusCode.NotFound or HttpStatusCode.Gone
                ? PushOutcome.DeviceGone
                : PushOutcome.NotSent;
        }
        catch (CryptographicException unusable)
        {
            LogUnusableKey(logger, unusable);
            return PushOutcome.DeviceGone;
        }
        catch (Exception failure)
            when (failure is HttpRequestException
                || (failure is TaskCanceledException && !cancellationToken.IsCancellationRequested))
        {
            LogFailure(logger, failure);
            return PushOutcome.NotSent;
        }
    }

    private static PushSubscription AddressOf(Device device)
    {
        var subscription = new PushSubscription { Endpoint = device.Address.Value };
        subscription.SetKey(PushEncryptionKeyName.P256DH, device.PublicKey);
        subscription.SetKey(PushEncryptionKeyName.Auth, device.Secret);
        return subscription;
    }

    [LoggerMessage(LogLevel.Warning, "A push service refused a notification with the status {Status}.")]
    private static partial void LogRefusal(ILogger logger, int status);

    [LoggerMessage(LogLevel.Warning, "A device has a key that encrypts nothing.")]
    private static partial void LogUnusableKey(ILogger logger, Exception failure);

    [LoggerMessage(LogLevel.Error, "A push service did not answer.")]
    private static partial void LogFailure(ILogger logger, Exception failure);
}
