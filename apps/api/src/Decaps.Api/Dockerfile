FROM mcr.microsoft.com/dotnet/sdk:10.0.405 AS build
WORKDIR /repository/apps/api
COPY package.json /repository/
COPY apps/api ./
RUN dotnet restore src/Decaps.Api/Decaps.Api.csproj --locked-mode -r linux-x64 -p:PublishReadyToRun=true
RUN dotnet publish src/Decaps.Api/Decaps.Api.csproj -c Release -r linux-x64 --no-restore \
    -p:PublishReadyToRun=true -p:OpenApiGenerateDocuments=false -o /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0.16-noble-chiseled@sha256:b0d2fb5222beaf8dd6501192a8cafbef42a04fcfcc72602ecd4c4e756aacc2fb AS runtime
WORKDIR /app
COPY --from=build /app ./
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
ENTRYPOINT ["dotnet", "Decaps.Api.dll"]
