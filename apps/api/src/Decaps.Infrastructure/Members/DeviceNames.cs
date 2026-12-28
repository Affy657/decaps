using Decaps.Domain.Members;

namespace Decaps.Infrastructure.Members;

internal static class DeviceNames
{
    private static readonly Dictionary<DeviceSystem, string> Systems = new()
    {
        [DeviceSystem.Iphone] = "iPhone",
        [DeviceSystem.Ipad] = "iPad",
        [DeviceSystem.Mac] = "Mac",
        [DeviceSystem.Android] = "Android",
        [DeviceSystem.Windows] = "Windows",
        [DeviceSystem.ChromeOs] = "ChromeOS",
        [DeviceSystem.Linux] = "Linux",
    };

    private static readonly Dictionary<Browser, string> Browsers = new()
    {
        [Browser.Safari] = "Safari",
        [Browser.Chrome] = "Chrome",
        [Browser.Firefox] = "Firefox",
        [Browser.Edge] = "Edge",
        [Browser.Opera] = "Opera",
        [Browser.SamsungInternet] = "Samsung Internet",
    };

    public static string Of(SignInDevice device, MemberLanguage language)
    {
        var isFrench = language == MemberLanguage.French;
        string?[] known =
        [
            device.System switch
            {
                null => null,
                DeviceSystem.MacOrIpad => isFrench ? "Mac ou iPad" : "Mac or iPad",
                { } system => Systems[system],
            },
            device.Browser is { } browser ? Browsers[browser] : null,
        ];
        var name = string.Join(", ", known.OfType<string>());
        return name.Length > 0 ? name : Unknown(isFrench);
    }

    private static string Unknown(bool isFrench) => isFrench ? "appareil inconnu" : "unknown device";
}
