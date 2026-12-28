using AwesomeAssertions;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class SignInDeviceTests
{
    private const string WebKit = "AppleWebKit/605.1.15 (KHTML, like Gecko)";
    private const string Blink = "AppleWebKit/537.36 (KHTML, like Gecko)";

    [Theory]
    [InlineData($"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) {WebKit} Version/26.0 Mobile/15E148 Safari/604.1", DeviceSystem.Iphone, Browser.Safari)]
    [InlineData($"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) {WebKit} Mobile/15E148", DeviceSystem.Iphone, null)]
    [InlineData($"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) {WebKit} CriOS/143.0.0.0 Mobile/15E148 Safari/604.1", DeviceSystem.Iphone, Browser.Chrome)]
    [InlineData($"Mozilla/5.0 (iPad; CPU OS 18_7 like Mac OS X) {WebKit} FxiOS/146.0 Mobile/15E148 Safari/605.1.15", DeviceSystem.Ipad, Browser.Firefox)]
    [InlineData($"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) {WebKit} CriOS/143.0.0.0 Safari/604.1", DeviceSystem.Ipad, Browser.Chrome)]
    [InlineData($"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) {WebKit} Version/26.0 Safari/605.1.15", DeviceSystem.MacOrIpad, Browser.Safari)]
    [InlineData($"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) {Blink} Chrome/143.0.0.0 Safari/537.36", DeviceSystem.Mac, Browser.Chrome)]
    [InlineData("Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:146.0) Gecko/20100101 Firefox/146.0", DeviceSystem.Mac, Browser.Firefox)]
    [InlineData($"Mozilla/5.0 (Linux; Android 10; K) {Blink} Chrome/143.0.0.0 Mobile Safari/537.36", DeviceSystem.Android, Browser.Chrome)]
    [InlineData($"Mozilla/5.0 (Linux; Android 10; K) {Blink} SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36", DeviceSystem.Android, Browser.SamsungInternet)]
    [InlineData($"Mozilla/5.0 (Windows NT 10.0; Win64; x64) {Blink} Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0", DeviceSystem.Windows, Browser.Edge)]
    [InlineData($"Mozilla/5.0 (X11; Linux x86_64) {Blink} Chrome/143.0.0.0 Safari/537.36 OPR/125.0.0.0", DeviceSystem.Linux, Browser.Opera)]
    [InlineData($"Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) {Blink} Chrome/143.0.0.0 Safari/537.36", DeviceSystem.ChromeOs, Browser.Chrome)]
    [InlineData("curl/8.17.0", null, null)]
    [InlineData("", null, null)]
    [InlineData(null, null, null)]
    public void Reads_only_the_system_and_the_browser(string? userAgent, DeviceSystem? system, Browser? browser)
    {
        SignInDevice.ReadFrom(userAgent).Should().Be(new SignInDevice(system, browser));
    }
}
