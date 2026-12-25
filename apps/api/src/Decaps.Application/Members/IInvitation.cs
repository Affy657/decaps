namespace Decaps.Application.Members;

public interface IInvitation
{
    string Code { get; }

    bool Accepts(string? invitation);
}
