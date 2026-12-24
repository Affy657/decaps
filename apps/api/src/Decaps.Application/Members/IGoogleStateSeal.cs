namespace Decaps.Application.Members;

public interface IGoogleStateSeal
{
    string Seal(GoogleState state);

    GoogleState? Open(string? sealedState);
}
