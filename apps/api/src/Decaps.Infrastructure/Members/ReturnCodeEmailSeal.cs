using System.Text;
using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.Infrastructure.Members;

public sealed class ReturnCodeEmailSeal(KeyedHash hash) : IEmailSeal
{
    public string Seal(EmailAddress email, ReturnCode code) =>
        SealedText.Seal(Encoding.UTF8.GetBytes(email.Value), KeyFor(code));

    public EmailAddress? Open(string? sealedEmail, ReturnCode code) =>
        sealedEmail is not null
        && EmailAddress.TryCreate(Encoding.UTF8.GetString(SealedText.Open(sealedEmail, KeyFor(code))), out var email)
            ? email
            : null;

    private byte[] KeyFor(ReturnCode code) => Convert.FromHexString(hash.Of($"google-address:{code.Value}"));
}
