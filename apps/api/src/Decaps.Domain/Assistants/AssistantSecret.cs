using Decaps.Domain.Members;

namespace Decaps.Domain.Assistants;

public readonly record struct AssistantSecret(string Value)
{
    public static AssistantSecret Generate() => new(RandomSecret.Generate());

    public string Hash() => RandomSecret.Hash(Value);

    public override string ToString() => nameof(AssistantSecret);
}
