namespace Decaps.Domain.Assistants;

public sealed record AssistantTokens(AssistantSecret Access, AssistantSecret Refresh)
{
    public static AssistantTokens Generate() => new(AssistantSecret.Generate(), AssistantSecret.Generate());
}
