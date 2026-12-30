using Decaps.Domain.Members;

namespace Decaps.Infrastructure.Members;

public static class SignInAlertEmail
{
    private static readonly Uri DevicesScreen = new("/app/settings/devices", UriKind.Relative);

    public static Email For(SignInDevice device, MemberLanguage language, Uri site)
    {
        var name = DeviceNames.Of(device, language);
        var devices = new Uri(site, DevicesScreen);
        return language switch
        {
            MemberLanguage.French => Email.Write(
                "Nouvel appareil connecté à ton compte Décaps'",
                $"Ton compte vient d'être ouvert sur un nouvel appareil ({name}).",
                EmailHighlight.OfLink("Voir mes appareils", devices),
                "Si c'est toi, tu n'as rien à faire. Sinon, déconnecte-le dans Réglages, Connexion et appareils, supprime les passkeys que tu ne reconnais pas, puis change le mot de passe de ta boîte mail ou de ton compte Google."),
            _ => Email.Write(
                "New device signed in to your Décaps' account",
                $"Your account was just opened on a new device ({name}).",
                EmailHighlight.OfLink("See my devices", devices),
                "If it was you, there is nothing to do. Otherwise, disconnect it in Settings, Sign-in and devices, delete the passkeys that you do not recognize, then change the password of your mailbox or of your Google account."),
        };
    }
}
