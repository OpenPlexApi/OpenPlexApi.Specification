using System.Net;
using System.Text;
using Microsoft.Kiota.Abstractions.Authentication;
using Microsoft.Kiota.Http.HttpClientLibrary;
using OpenPlexApi;

// Only the HTTP transport is substituted. The generated request builders, adapter and parser are real.
using var transport = new FixtureTransport();
using var http = new HttpClient(transport);
using var adapter = new HttpClientRequestAdapter(new AnonymousAuthenticationProvider(), httpClient: http) { BaseUrl = "https://pilot.invalid" };
var sdk = new OpenPlexClient(adapter);
PlexMediaServerClient client = sdk.MediaServer;
PlexServicesClient services = sdk.Services;
var listing = client.Library.Sections["7"].All;

transport.Expect("/library/sections/7/all?includeGuids=1", """
    {"MediaContainer":{"size":1,"offset":2,"totalSize":5,"librarySectionID":7,"viewGroup":"movie","Metadata":[{"guid":"plex://movie/test","Guid":[{"id":"future-provider://42"}],"newField":"sentinel"}]}}
    """);
var page = (await listing.GetAsync(c => c.QueryParameters.IncludeGuids = 1))?.MediaContainer;
Require(page is { Size: 1, Offset: 2, TotalSize: 5, LibrarySectionID: 7, ViewGroup: "movie" }, "listing lost paging or section context");
Require(page!.Metadata is [{ Guid: "plex://movie/test", MetadataFieldsGuid: [{ Id: "future-provider://42" }] }], "listing lost or conflated guid/Guid");
Require(page.Metadata![0].AdditionalData.TryGetValue("newField", out var extra) && Equals(extra, "sentinel"), "unknown field lost");

transport.Expect("/library/sections/7/all?includeFields=ratingKey", """
    {"MediaContainer":{"Metadata":[{"ratingKey":"42","Genre":[{}],"Media":[{"Part":[{"size":1048576}]}]}]}}
    """);
var sparse = (await listing.GetAsync(c => c.QueryParameters.IncludeFields = "ratingKey"))?.MediaContainer;
Require(sparse?.Metadata is [{ RatingKey: "42", Key: null, Title: null, Guid: null, MetadataFieldsGuid: null,
    Genre: [{ Tag: null }], Media: [{ Id: null, Part: [{ Id: null, Key: null, Size: 1048576 }] }] }], "sparse listing lost nested elements or populated omitted attributes");

var detail = client.Library.Metadata["42"];
transport.Expect("/library/metadata/42", """
    {"MediaContainer":{"librarySectionTitle":"Movies","size":1,"Metadata":[{"Guid":[{"id":"tmdb://42"}],"guid":"plex://movie/test","rating":8,"Rating":[{"image":"imdb://image.rating","type":"audience","value":7.5}],"Media":[{"id":1,"Part":[{"id":2,"key":"/library/parts/2/file.mkv","Stream":[{"id":3,"streamType":1,"codec":"h264","displayTitle":"1080p"}]}]}]}]}}
    """);
var item = (await detail.GetAsync())?.MediaContainer;
Require(item is { LibrarySectionTitle: "Movies", Size: 1, Metadata: [{ Guid: "plex://movie/test", MetadataFieldsGuid: [{ Id: "tmdb://42" }],
    Rating: 8, DetailMetadataRating: [{ Type: "audience", Value: 7.5 }], Media: [{ Part: [{ Stream: [{ Codec: "h264", Key: null }] }] }] }] }, "detail lost identifiers, external rating, or keyless stream");

transport.Expect("/library/metadata/42?includeGuids=true", """
    {"MediaContainer":{"Metadata":[{"ratingKey":"42","Guid":[]},{"ratingKey":"43"}]}}
    """);
var unmatched = (await detail.GetAsync(c => c.QueryParameters.IncludeGuids = true))?.MediaContainer;
Require(unmatched?.Metadata is [{ RatingKey: "42", MetadataFieldsGuid: [] }, { RatingKey: "43", MetadataFieldsGuid: null }], "empty and omitted external IDs became indistinguishable");

Require(client.Library.Sections.EmptyPathSegment.ToGetRequestInformation().URI == new Uri("https://pilot.invalid/library/sections/"), "PMS fallback lost its trailing slash");
Require(services.Api.Users.EmptyPathSegment.ToGetRequestInformation().URI == new Uri("https://plex.tv/api/users/"), "Plex legacy route lost its host or trailing slash");
Require(services.Api.V2.Resources.ToGetRequestInformation().URI == new Uri("https://plex.tv/api/v2/resources"), "Plex v2 request used the wrong origin or base path");
Require(services.ClientIdentity.Auth.Keys.ToGetRequestInformation().URI == new Uri("https://clients.plex.tv/api/v2/auth/keys"), "client identity request used the wrong host");
Require(services.Discover.Library.Sections.Watchlist.All.ToGetRequestInformation().URI == new Uri("https://discover.provider.plex.tv/library/sections/watchlist/all"), "Discover request used the wrong host");
var watchlistWrite = services.Discover.Actions.AddToWatchlist.ToPutRequestInformation(c => c.QueryParameters.RatingKey = "fixture-item");
Require(watchlistWrite.HttpMethod == Microsoft.Kiota.Abstractions.Method.PUT &&
    watchlistWrite.URI == new Uri("https://discover.provider.plex.tv/actions/addToWatchlist?ratingKey=fixture-item"),
    "Discover watchlist write lost its method, destination, or query parameter");
Require(typeof(OpenPlexClient).Assembly.GetTypes().All(type => type.Namespace == "OpenPlexApi"), "SDK generated a sub-namespace");
Console.WriteLine("PASS: library decoding, PMS and Plex request routing, and literal trailing slashes.");

static void Require(bool condition, string message)
{
    if (!condition) throw new InvalidDataException(message);
}

sealed class FixtureTransport : HttpMessageHandler
{
    private (string Path, string Json)? next;
    public void Expect(string path, string json) => next = (path, json);

    protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
    {
        var (path, json) = next ?? throw new InvalidOperationException("Unexpected request");
        next = null;
        if (request.Method != HttpMethod.Get || request.RequestUri != new Uri("https://pilot.invalid" + path))
            throw new InvalidDataException($"Expected GET {path}; received {request.Method} {request.RequestUri}");
        return Task.FromResult(new HttpResponseMessage(HttpStatusCode.OK) { Content = new StringContent(json, Encoding.UTF8, "application/json") });
    }
}
