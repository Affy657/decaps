using System.Text.Json.Serialization;
using Decaps.Application.Assistants;
using Decaps.Domain.Assistants;

namespace Decaps.Api.Assistants;

public sealed record ResourceMetadata(
    [property: JsonPropertyName("resource")] string Resource,
    [property: JsonPropertyName("authorization_servers")] IReadOnlyList<string> AuthorizationServers,
    [property: JsonPropertyName("bearer_methods_supported")] IReadOnlyList<string> BearerMethods,
    [property: JsonPropertyName("resource_name")] string Name)
{
    public static ResourceMetadata From(AssistantAddresses addresses) =>
        new(addresses.Resource, [addresses.Issuer], ["header"], "Décaps'");
}

public sealed record ServerMetadata(
    [property: JsonPropertyName("issuer")] string Issuer,
    [property: JsonPropertyName("authorization_endpoint")] string Authorization,
    [property: JsonPropertyName("token_endpoint")] string Tokens,
    [property: JsonPropertyName("response_types_supported")] IReadOnlyList<string> ResponseTypes,
    [property: JsonPropertyName("grant_types_supported")] IReadOnlyList<string> GrantTypes,
    [property: JsonPropertyName("token_endpoint_auth_methods_supported")] IReadOnlyList<string> AuthenticationMethods,
    [property: JsonPropertyName("code_challenge_methods_supported")] IReadOnlyList<string> ChallengeMethods,
    [property: JsonPropertyName("client_id_metadata_document_supported")] bool KnowsClientsByAddress,
    [property: JsonPropertyName("authorization_response_iss_parameter_supported")] bool NamesItselfInAnswers)
{
    public static ServerMetadata From(AssistantAddresses addresses) => new(
        addresses.Issuer,
        addresses.Authorization,
        addresses.Tokens,
        [AuthorizationRequest.CodeResponse],
        [TokenForm.CodeGrant, TokenForm.RefreshGrant],
        ["none"],
        [CodeChallenge.Method],
        KnowsClientsByAddress: true,
        NamesItselfInAnswers: true);
}
