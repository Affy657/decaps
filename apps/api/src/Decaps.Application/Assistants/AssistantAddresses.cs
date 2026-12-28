namespace Decaps.Application.Assistants;

public sealed class AssistantAddresses(Uri site)
{
    public const string ResourceMetadataPath = "/.well-known/oauth-protected-resource" + ResourcePath;
    public const string ServerMetadataPath = "/.well-known/oauth-authorization-server";

    private const string ResourcePath = "/api/mcp";

    public string Issuer { get; } = site.GetLeftPart(UriPartial.Authority);

    public string Resource => Issuer + ResourcePath;

    public string ResourceMetadata => Issuer + ResourceMetadataPath;

    public string Authorization => Issuer + "/app/admin/assistant/authorization";

    public string Tokens => Issuer + "/api/assistant/tokens";

    public bool NameThisResource(string? resource) => resource is null || resource.TrimEnd('/') == Resource;
}
