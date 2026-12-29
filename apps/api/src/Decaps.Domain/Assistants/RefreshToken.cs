using Decaps.Domain.Members;

namespace Decaps.Domain.Assistants;

public readonly record struct RefreshToken(string Value)
{
    private const char Separator = '.';

    public string Approval => Value.Split(Separator)[0];

    public static RefreshToken Generate(string approval) => new($"{approval}{Separator}{RandomSecret.Generate()}");

    public string Hash() => RandomSecret.Hash(Value);

    public override string ToString() => nameof(RefreshToken);
}
