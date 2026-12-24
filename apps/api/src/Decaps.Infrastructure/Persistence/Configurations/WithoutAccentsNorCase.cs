namespace Decaps.Infrastructure.Persistence.Configurations;

internal static class WithoutAccentsNorCase
{
    public static string Of(string column) =>
        $@"lower(regexp_replace(normalize({column}, NFD), '[\u0300-\u036F]', '', 'g'))";
}
