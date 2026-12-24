using Microsoft.AspNetCore.OpenApi;
using Microsoft.OpenApi;

namespace Decaps.Api;

internal sealed class RequiredDiscriminators : IOpenApiDocumentTransformer
{
    public Task TransformAsync(
        OpenApiDocument document,
        OpenApiDocumentTransformerContext context,
        CancellationToken cancellationToken)
    {
        var schemas = document.Components?.Schemas ?? new Dictionary<string, IOpenApiSchema>(StringComparer.Ordinal);
        foreach (var discriminator in schemas.Values.Select(schema => schema.Discriminator).OfType<OpenApiDiscriminator>())
        {
            Require(discriminator, schemas);
        }

        return Task.CompletedTask;
    }

    private static void Require(OpenApiDiscriminator discriminator, IDictionary<string, IOpenApiSchema> schemas)
    {
        if (discriminator is not { PropertyName: { } property, Mapping: { } answers })
        {
            return;
        }

        foreach (var reference in answers.Values)
        {
            if (reference.Reference.Id is { } name && schemas[name] is OpenApiSchema schema)
            {
                schema.Required ??= new HashSet<string>(StringComparer.Ordinal);
                schema.Required.Add(property);
            }
        }
    }
}
