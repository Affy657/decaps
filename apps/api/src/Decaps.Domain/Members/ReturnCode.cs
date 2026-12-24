namespace Decaps.Domain.Members;

public readonly record struct ReturnCode(string Value)
{
    public static ReturnCode Generate() => new(RandomSecret.Generate());

    public string Hash() => RandomSecret.Hash(Value);

    public override string ToString() => nameof(ReturnCode);
}
