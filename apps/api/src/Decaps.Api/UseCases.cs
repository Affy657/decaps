using Decaps.Application.Additions;
using Decaps.Application.Assistants;
using Decaps.Application.Beers;
using Decaps.Application.Breweries;
using Decaps.Application.CatalogGaps;
using Decaps.Application.Collections;
using Decaps.Application.CutOuts;
using Decaps.Application.Extras;
using Decaps.Application.Friends;
using Decaps.Application.Maintenance;
using Decaps.Application.Members;
using Decaps.Application.Notifications;
using Decaps.Application.Photos;
using Decaps.Application.Reviews;
using Decaps.Application.Strikes;
using Decaps.Application.Usage;

namespace Decaps.Api;

internal static class UseCases
{
    public static IServiceCollection AddUseCases(this IServiceCollection services) =>
        services
            .AddScoped<AddBeer>()
            .AddScoped<AddBrewery>()
            .AddScoped<AddUnknownBeer>()
            .AddScoped<AddUnknownExtra>()
            .AddScoped<AlertAboutNewDevice>()
            .AddScoped<AnnounceApprovals>()
            .AddScoped<AnnounceTasting>()
            .AddScoped<ApproveAssistant>()
            .AddScoped<BreweryLogos>()
            .AddScoped<CloseOwnSession>()
            .AddScoped<CloseSession>()
            .AddScoped<CollectExtra>()
            .AddScoped<CompleteEntry>()
            .AddScoped<CreatePasskey>()
            .AddScoped<CreateProfile>()
            .AddScoped<DecideReport>()
            .AddScoped<DeliverNotification>()
            .AddScoped<EditProfile>()
            .AddScoped<EraseExpired>()
            .AddScoped<ExamineAdditions>()
            .AddScoped<FindAssistant>()
            .AddScoped<FindSignedInMember>()
            .AddScoped<FollowMember>()
            .AddScoped<GiveAssistantTokens>()
            .AddScoped<GiveOpinion>()
            .AddScoped<GiveStrike>()
            .AddScoped<LookUpCode>()
            .AddScoped<NewBeerLimit>()
            .AddScoped<NotifyMember>()
            .AddScoped<NotifyOnceADay>()
            .AddScoped<OpenGoogleSession>()
            .AddScoped<OpenPasskeySession>()
            .AddScoped<OpenSession>()
            .AddScoped<PrivateBeta>()
            .AddScoped<RaiseCheer>()
            .AddScoped<ReadAdditionPhoto>()
            .AddScoped<ReadAssistantWork>()
            .AddScoped<ReadCatalogGaps>()
            .AddScoped<ReadCatalogPhoto>()
            .AddScoped<ReadCode>()
            .AddScoped<ReadExtraPhoto>()
            .AddScoped<ReadLeaderboard>()
            .AddScoped<ReadMemberBeers>()
            .AddScoped<ReadOwnPhoto>()
            .AddScoped<ReadOwnedBeers>()
            .AddScoped<ReadRecap>()
            .AddScoped<ReadReportedPhoto>()
            .AddScoped<ReadSentBeers>()
            .AddScoped<ReadUsage>()
            .AddScoped<ReadWorldLeaderboard>()
            .AddScoped<ReceiveGoogleReturn>()
            .AddScoped<RecordScan>()
            .AddScoped<RejectAddition>()
            .AddScoped<RejectChange>()
            .AddScoped<RejectExtra>()
            .AddScoped<RemoveCollected>()
            .AddScoped<RepairCatalog>()
            .AddScoped<ApproveExtraAddition>()
            .AddScoped<CorrectExtra>()
            .AddScoped<OpenCutOuts>()
            .AddScoped<PublishCutOut>()
            .AddScoped<ShowCutOut>()
            .AddScoped<AskForAnotherPhoto>()
            .AddScoped<ReplaceCatalogPhoto>()
            .AddScoped<ReplaceExtraPhoto>()
            .AddScoped<SearchBeers>()
            .AddScoped<SearchCatalogEntries>()
            .AddScoped<SecondCheck>()
            .AddScoped<SendBeer>()
            .AddScoped<SendBeerPhoto>()
            .AddScoped<SendFeedback>()
            .AddScoped<SendLoginCode>()
            .AddScoped<ShowProfilePhoto>()
            .AddScoped<StartGoogleSignIn>()
            .AddScoped<StartPasskeySignIn>()
            .AddScoped<TellApprovals>()
            .AddScoped<TryNotification>()
            .AddScoped<UndoFact>()
            .AddScoped<WelcomeMember>()
            .AddScoped<WelcomePerson>();
}
