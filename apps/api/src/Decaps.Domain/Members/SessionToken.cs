namespace Decaps.Domain.Members;

public readonly record struct SessionToken(string Value)
{
    public static SessionToken Generate() => new(RandomSecret.Generate());

    public string Hash() => RandomSecret.Hash(Value);

    public override string ToString() => nameof(SessionToken);
}
