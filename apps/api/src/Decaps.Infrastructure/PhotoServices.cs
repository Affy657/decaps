using Decaps.Application.Photos;
using Decaps.Infrastructure.Photos;
using Google.Apis.Auth.OAuth2;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;

namespace Decaps.Infrastructure;

public static class PhotoServices
{
    private const string Section = "Photos";
    private const string StorageAccess = "https://www.googleapis.com/auth/devstorage.read_write";

    private static readonly TimeSpan StorageTimeout = TimeSpan.FromSeconds(20);

    public static IServiceCollection AddPhotos(this IServiceCollection services)
    {
        services.AddOptions<PhotoOptions>()
            .Configure<IConfiguration>((options, configuration) => configuration.GetSection(Section).Bind(options));
        services.AddSingleton(new Lazy<ITokenAccess>(
            () => GoogleCredential.GetApplicationDefault().CreateScoped(StorageAccess),
            LazyThreadSafetyMode.PublicationOnly));
        services.AddTransient<CloudAccessHandler>();
        services.AddHttpClient<IPhotoStore, CloudPhotoStore>((provider, http) =>
        {
            http.BaseAddress = provider.GetRequiredService<IOptions<PhotoOptions>>().Value.EmulatorUrl ?? CloudPhotoStore.Address;
            http.Timeout = StorageTimeout;
        }).AddHttpMessageHandler<CloudAccessHandler>();
        return services;
    }

    public static IServiceCollection RequirePhotosOnStart(this IServiceCollection services)
    {
        services.AddOptions<PhotoOptions>()
            .Validate(options => options.Bucket.Length > 0, $"{Section}:{nameof(PhotoOptions.Bucket)} is missing.")
            .ValidateOnStart();
        return services;
    }
}
