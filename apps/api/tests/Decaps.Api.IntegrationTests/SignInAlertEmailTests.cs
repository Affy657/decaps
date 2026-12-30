using AwesomeAssertions;
using Decaps.Domain.Members;
using Decaps.Infrastructure.Members;

namespace Decaps.Api.IntegrationTests;

public sealed class SignInAlertEmailTests
{
    private static readonly Uri Site = new("https://decaps.example");

    [Theory]
    [InlineData(MemberLanguage.French, "Nouvel appareil", "Voir mes appareils", "Mac ou iPad, Safari", "Réglages, Connexion et appareils", "passkeys")]
    [InlineData(MemberLanguage.English, "New device", "See my devices", "Mac or iPad, Safari", "Settings, Sign-in and devices", "passkeys")]
    public void Names_the_device_and_leads_to_the_list(
        MemberLanguage language,
        string subject,
        string link,
        string device,
        string place,
        string otherWayIn)
    {
        var email = SignInAlertEmail.For(new SignInDevice(DeviceSystem.MacOrIpad, Browser.Safari), language, Site);

        email.Subject.Should().StartWith(subject);
        email.Text.Should().Contain(link).And.Contain(device).And.Contain("https://decaps.example/app/settings/devices");
        email.Text.Should().Contain(place).And.Contain(otherWayIn);
        email.Html.Should().Contain(link).And.Contain(device)
            .And.Contain("href=\"https://decaps.example/app/settings/devices\"");
    }

    [Theory]
    [MemberData(nameof(Devices))]
    public void Has_a_name_for_every_device(DeviceSystem system, Browser browser) =>
        SignInAlertEmail.For(new SignInDevice(system, browser), MemberLanguage.French, Site)
            .Text.Should().MatchRegex(@"\(\w[^,]+, \w[^)]+\)");

    [Fact]
    public void Says_when_the_device_is_unknown() =>
        SignInAlertEmail.For(default, MemberLanguage.French, Site).Text.Should().Contain("(appareil inconnu)");

    public static TheoryData<DeviceSystem, Browser> Devices()
    {
        var devices = new TheoryData<DeviceSystem, Browser>();
        foreach (var system in Enum.GetValues<DeviceSystem>())
        {
            devices.Add(system, Browser.Chrome);
        }

        foreach (var browser in Enum.GetValues<Browser>())
        {
            devices.Add(DeviceSystem.Iphone, browser);
        }

        return devices;
    }
}
