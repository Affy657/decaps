using Decaps.Domain.Assistants;

namespace Decaps.Application.Assistants;

internal static class Claude
{
    public const string ReturnAddress = "https://claude.ai/api/mcp/auth_callback";

    private const string Site = "https://claude.ai/";

    public static bool IsKnownAs(string client) =>
        client.StartsWith(Site, StringComparison.Ordinal) && client.Length > Site.Length && client.Length <= AssistantAccess.ClientLength;
}
