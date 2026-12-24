using System.Text.Json.Nodes;
using Microsoft.AspNetCore.OpenApi;
using Microsoft.OpenApi;

namespace Decaps.Api;

internal sealed class EnumSchemas : IOpenApiSchemaTransformer
{
    public Task TransformAsync(
        OpenApiSchema schema,
        OpenApiSchemaTransformerContext context,
        CancellationToken cancellationToken)
    {
        var type = context.JsonTypeInfo.Type;
        if ((Nullable.GetUnderlyingType(type) ?? type) is { IsEnum: true } values)
        {
            schema.Enum = [.. Enum.GetValues(values).Cast<object>().Select(value => (JsonNode)EnumNames.Of(value))];
        }

        return Task.CompletedTask;
    }
}
