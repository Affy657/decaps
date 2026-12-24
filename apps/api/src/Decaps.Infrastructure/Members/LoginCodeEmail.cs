using System.Net;
using Decaps.Domain.Members;

namespace Decaps.Infrastructure.Members;

public sealed record LoginCodeEmail(string Subject, string Text, string Html)
{
    public static LoginCodeEmail For(LoginDigits digits, MemberLanguage language) => language switch
    {
        MemberLanguage.French => Write(
            $"{digits.Value}, ton code Décaps'",
            "Ton code pour te connecter à Décaps' :",
            digits,
            "Il marche une seule fois, pendant 10 minutes. Si tu n'as rien demandé, ignore cet email."),
        _ => Write(
            $"{digits.Value}, your Décaps' code",
            "Your code to sign in to Décaps':",
            digits,
            "It works once, for 10 minutes. If you did not ask for it, ignore this email."),
    };

    private static LoginCodeEmail Write(string subject, string intro, LoginDigits digits, string note) => new(
        subject,
        $"{intro}\n\n{digits.Value}\n\n{note}\n",
        $"""
        <div style="background:#ffc414;padding:32px 16px;font-family:Rubik,Arial,sans-serif;color:#2e1207">
          <div style="max-width:420px;margin:auto;background:#fff7e3;border-radius:20px;padding:24px;text-align:center">
            <p style="margin:0;font-size:16px">{WebUtility.HtmlEncode(intro)}</p>
            <p style="margin:20px 0;font-size:36px;font-weight:bold;letter-spacing:6px">{digits.Value}</p>
            <p style="margin:0;font-size:14px">{WebUtility.HtmlEncode(note)}</p>
          </div>
        </div>
        """);
}
