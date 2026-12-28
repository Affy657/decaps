namespace Decaps.Domain.Members;

public readonly record struct SignInDevice(DeviceSystem? System, Browser? Browser)
{
    private const string Mac = "Macintosh";

    private static readonly (string Mark, Browser Browser)[] BrowserMarks =
    [
        ("SamsungBrowser/", Members.Browser.SamsungInternet),
        ("Edg/", Members.Browser.Edge),
        ("EdgA/", Members.Browser.Edge),
        ("EdgiOS/", Members.Browser.Edge),
        ("OPR/", Members.Browser.Opera),
        ("OPT/", Members.Browser.Opera),
        ("Firefox/", Members.Browser.Firefox),
        ("FxiOS/", Members.Browser.Firefox),
        ("CriOS/", Members.Browser.Chrome),
        ("Chrome/", Members.Browser.Chrome),
        ("Safari/", Members.Browser.Safari),
    ];

    private static readonly (string Mark, DeviceSystem System)[] SystemMarks =
    [
        ("iPhone", DeviceSystem.Iphone),
        ("iPad", DeviceSystem.Ipad),
        ("Android", DeviceSystem.Android),
        ("Windows", DeviceSystem.Windows),
        ("CrOS", DeviceSystem.ChromeOs),
        ("Linux", DeviceSystem.Linux),
    ];

    private static readonly string[] IpadBrowserMarks = ["CriOS/", "FxiOS/", "EdgiOS/", "OPT/"];

    private static readonly string[] MacBrowserMarks = ["Chrome/", "Firefox/"];

    public static SignInDevice ReadFrom(string? userAgent) =>
        userAgent is null ? default : new SignInDevice(SystemIn(userAgent), Find(userAgent, BrowserMarks));

    private static DeviceSystem? SystemIn(string userAgent) =>
        userAgent.Contains(Mac, StringComparison.Ordinal)
            ? MacOrIpadIn(userAgent)
            : Find(userAgent, SystemMarks);

    private static DeviceSystem MacOrIpadIn(string userAgent)
    {
        if (HasOneOf(userAgent, IpadBrowserMarks))
        {
            return DeviceSystem.Ipad;
        }

        return HasOneOf(userAgent, MacBrowserMarks) ? DeviceSystem.Mac : DeviceSystem.MacOrIpad;
    }

    private static bool HasOneOf(string userAgent, string[] marks) =>
        Array.Exists(marks, mark => userAgent.Contains(mark, StringComparison.Ordinal));

    private static TFound? Find<TFound>(string userAgent, (string Mark, TFound Found)[] marks)
        where TFound : struct =>
        Array.Find(marks, known => userAgent.Contains(known.Mark, StringComparison.Ordinal)) is { Mark: not null } match
            ? match.Found
            : null;
}
