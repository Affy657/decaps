using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public interface IEmailSeal
{
    string Seal(EmailAddress email, ReturnCode code);

    EmailAddress? Open(string? sealedEmail, ReturnCode code);
}
