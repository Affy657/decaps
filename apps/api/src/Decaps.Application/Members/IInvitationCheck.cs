namespace Decaps.Application.Members;

public interface IInvitationCheck
{
    bool Accepts(string? invitation);
}
