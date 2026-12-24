namespace Decaps.Api.IntegrationTests.AccessMatrix;

internal sealed record AccessMatrixRow(string Route, IReadOnlyDictionary<string, string> Answers);
