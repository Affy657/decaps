using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public interface IIdentityHasher
{
    EmailHash Hash(EmailAddress email);

    string Hash(EmailHash email, LoginDigits digits);

    VisitorHash HashVisitor(string address);
}
