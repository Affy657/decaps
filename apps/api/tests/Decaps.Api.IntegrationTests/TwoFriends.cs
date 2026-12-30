using Decaps.Domain.Beers;

namespace Decaps.Api.IntegrationTests;

public sealed class TwoFriends : IDisposable
{
    public string Suffix { get; } = Guid.CreateVersion7().ToString("N")[^8..];

    public string Adrien => $"Adrien{Suffix}";

    public string Lucas => $"Lucas{Suffix}";

    public HttpClient PhoneOfAdrien { get; private set; } = new();

    public HttpClient PhoneOfLucas { get; private set; } = new();

    public async Task SignUpAsync(PostgresApiFixture api, BeerId? collectedByLucas = null)
    {
        PhoneOfAdrien = await api.CreateMemberClientAsync(name: Adrien);
        PhoneOfLucas = await api.CreateMemberClientAsync(collected: collectedByLucas, name: Lucas);
        await api.FollowAsync(Adrien, Lucas);
    }

    public void Dispose()
    {
        PhoneOfAdrien.Dispose();
        PhoneOfLucas.Dispose();
    }
}
