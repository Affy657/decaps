using Decaps.Api.Members;
using Decaps.Application.Assistants;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Assistants;

public static class AssistantConnectionEndpoints
{
    public static IEndpointRouteBuilder MapAssistantConnectionEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapGet(
                AssistantAddresses.ResourceMetadataPath,
                (AssistantAddresses addresses) => TypedResults.Ok(ResourceMetadata.From(addresses)))
            .AllowAnonymous()
            .ExcludeFromDescription();
        routes.MapGet(
                AssistantAddresses.ServerMetadataPath,
                (AssistantAddresses addresses) => TypedResults.Ok(ServerMetadata.From(addresses)))
            .AllowAnonymous()
            .ExcludeFromDescription();
        routes.MapPost("/assistant/tokens", GiveTokensAsync)
            .AllowAnonymous()
            .DisableAntiforgery()
            .ExcludeFromDescription();
        routes.MapMcp("/mcp").OpenToAssistantOnly();
        return routes;
    }

    private static async Task<Results<Ok<TokenResponse>, BadRequest<TokenRefusal>>> GiveTokensAsync(
        IFormCollection sent,
        GiveAssistantTokens give,
        AssistantAddresses addresses,
        CancellationToken cancellationToken)
    {
        var form = new TokenForm(sent);
        if (!addresses.NameThisResource(form.Resource))
        {
            return Refuse("invalid_target");
        }

        return form switch
        {
            { Grant: TokenForm.CodeGrant, Code: { } code, Verifier: { } verifier, Client: { } client } =>
                Answer(await give.ForCodeAsync(code, verifier, client, cancellationToken)),
            { Grant: TokenForm.RefreshGrant, Refresh: { } used, Client: { } client } =>
                Answer(await give.ForRefreshAsync(used, client, cancellationToken)),
            { Grant: TokenForm.CodeGrant or TokenForm.RefreshGrant } => Refuse("invalid_request"),
            _ => Refuse("unsupported_grant_type"),
        };
    }

    private static Results<Ok<TokenResponse>, BadRequest<TokenRefusal>> Answer(GivenTokens? given) =>
        given is null ? Refuse("invalid_grant") : TypedResults.Ok(TokenResponse.From(given));

    private static BadRequest<TokenRefusal> Refuse(string error) => TypedResults.BadRequest(new TokenRefusal(error));
}
