namespace Decaps.Domain.Assistants;

public sealed record AssistantTokens(AssistantSecret Access, RefreshToken Refresh)
{
    public static AssistantTokens Generate(string approval) =>
        new(AssistantSecret.Generate(), RefreshToken.Generate(approval));
}
