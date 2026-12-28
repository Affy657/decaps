using Decaps.Domain.Members;

namespace Decaps.Infrastructure.Members;

public static class LoginCodeEmail
{
    public static Email For(LoginDigits digits, MemberLanguage language) => language switch
    {
        MemberLanguage.French => Email.Write(
            $"{digits.Value}, ton code Décaps'",
            "Ton code pour te connecter à Décaps' :",
            EmailHighlight.OfDigits(digits.Value),
            "Il marche une seule fois, pendant 10 minutes. Si tu n'as rien demandé, ignore cet email."),
        _ => Email.Write(
            $"{digits.Value}, your Décaps' code",
            "Your code to sign in to Décaps':",
            EmailHighlight.OfDigits(digits.Value),
            "It works once, for 10 minutes. If you did not ask for it, ignore this email."),
    };
}
