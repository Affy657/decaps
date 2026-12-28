using System.Net;

namespace Decaps.Infrastructure.Members;

public sealed record Email(string Subject, string Text, string Html)
{
    public static Email Write(string subject, string intro, EmailHighlight highlight, string note) => new(
        subject,
        $"{intro}\n\n{highlight.Text}\n\n{note}\n",
        $"""
        <div style="background:#ffc414;padding:32px 16px;font-family:Rubik,Arial,sans-serif;color:#2e1207">
          <div style="max-width:420px;margin:auto;background:#fff7e3;border-radius:20px;padding:24px;text-align:center">
            <p style="margin:0;font-size:16px">{WebUtility.HtmlEncode(intro)}</p>
            {highlight.Html}
            <p style="margin:0;font-size:14px">{WebUtility.HtmlEncode(note)}</p>
          </div>
        </div>
        """);
}
