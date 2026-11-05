using System.Text.Json.Serialization;

namespace Decaps.Seed;

internal sealed record CatalogBeer(
    string Id,
    [property: JsonPropertyName("nom")] string Name,
    [property: JsonPropertyName("marque")] string Brand,
    [property: JsonPropertyName("variante")] string Variant,
    string Style,
    [property: JsonPropertyName("couleur")] string Color,
    [property: JsonPropertyName("degre")] decimal? AlcoholByVolume,
    [property: JsonPropertyName("contenant")] string Container,
    [property: JsonPropertyName("etiquette")] string LabelColor,
    [property: JsonPropertyName("capsule")] string CapColor);

internal sealed record CatalogCode(
    string Gtin,
    [property: JsonPropertyName("biere")] string BeerId,
    [property: JsonPropertyName("contenanceCl")] decimal? VolumeCentiliters,
    [property: JsonPropertyName("contenant")] string? Container);
