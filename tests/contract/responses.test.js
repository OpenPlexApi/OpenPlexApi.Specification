import { expect, test } from 'bun:test';
import Ajv2020 from 'ajv/dist/2020.js';
import { spec } from './bundle.js';

// OpenAPI 3.1 formats are annotations. Keep validation strict without coercing wire values.
const ajv = new Ajv2020({
  validateFormats: false,
  inlineRefs: false,
  keywords: ['components', 'example', 'x-enum-varnames', 'x-speakeasy-enums',
    'x-speakeasy-unknown-fields', 'x-speakeasy-name-override', 'x-speakeasy-error-message'],
});

function validator(schema) {
  const validate = ajv.compile({ components: spec.components, ...schema });
  return (value, valid = true) => {
    const accepted = validate(value);
    expect(accepted, `${JSON.stringify(value)}: ${ajv.errorsText(validate.errors)}`).toBe(valid);
  };
}

function jsonResponse(operation, status = 200) {
  const response = operation.responses[status];
  const body = response.$ref ? spec.components.responses[response.$ref.split('/').at(-1)] : response;
  return validator(body.content['application/json'].schema);
}

const listing = jsonResponse(spec.paths['/library/sections/{sectionId}/all'].get);
const detail = jsonResponse(spec.paths['/library/metadata/{ids}'].get);
const page = item => ({ MediaContainer: { size: 1, Metadata: [item] } });
const part = { id: 2, key: '/library/parts/2/file.mkv' };
const withStream = stream => page({ Media: [{ id: 1, Part: [{ ...part, Stream: [stream] }] }] });

for (const [field, streamType, number, text] of [
  ['score', 3, 95.5, '54567'], ['lra', 2, 8.5, '7.29'], ['gain', 2, -12.2, '-12.20'],
  ['albumGain', 2, -12.2, '-12.20'], ['albumPeak', 2, 1, '1.000000'], ['albumRange', 2, 7.57, '7.571787'],
]) {
  test(`stream ${field} accepts numbers and numeric strings only`, () => {
    const stream = value => withStream({ id: 3, streamType, [field]: value });
    for (const value of [number, text, '12.5']) listing(stream(value));
    for (const value of ['invalid', '12.5dB', '', null, true, {}, []]) listing(stream(value), false);
  });
}

for (const [field, streamType] of [['streamIdentifier', 2], ['minLines', 4], ['userID', 3]]) {
  test(`stream ${field} distinguishes decimal identifiers and counts from fractions`, () => {
    const stream = value => withStream({ id: 3, streamType, [field]: value });
    for (const value of [3, '3']) detail(stream(value));
    for (const value of [3.5, '3.5', '3a', false]) detail(stream(value), false);
  });
}

test('playback decisions accept decimal section ID strings without widening library metadata', () => {
  const decision = jsonResponse(spec.paths['/{transcodeType}/:/transcode/universal/decision'].get);
  decision(page({}));
  for (const librarySectionID of [1, '1', '123']) decision(page({ librarySectionID }));
  for (const librarySectionID of ['', '3a', '1.5', 1.5, null, true]) decision(page({ librarySectionID }), false);
  for (const item of [{ Genre: [{}] }, { Guid: [{}] }, { Media: [{ Part: [part] }] }, { skipCount: '1' }]) {
    decision(page(item), false);
  }
  for (const validate of [listing, detail, jsonResponse(spec.paths['/library/sections/{sectionId}/folder'].get)]) {
    validate(page({ librarySectionID: 1 }));
    validate(page({ librarySectionID: '1' }), false);
  }
});

test('section visibility also accepts integer 2 without widening boolean flags', () => {
  const sections = jsonResponse(spec.paths['/library/sections/all'].get);
  const section = fields => ({ MediaContainer: { size: 1, Directory: [{ type: 'movie', language: 'en', uuid: 'section-1', ...fields }] } });
  sections(section({}));
  for (const hidden of [0, 1, 2, '0', '1']) sections(section({ hidden }));
  for (const hidden of [null, true, false, 3, 'false', '2']) sections(section({ hidden }), false);
  validator(spec.components.schemas.BoolIntOrString)(2, false);
});

for (const [name, validate] of [['listing', listing], ['detail', detail]]) {
  test(`${name} accepts the original title sentinel without widening boolean flags`, () => {
    for (const useOriginalTitle of [false, true, '0', '1', '-1']) validate(page({ useOriginalTitle }));
    for (const useOriginalTitle of [null, -1, 0, 1, '2', 'false', '']) validate(page({ useOriginalTitle }), false);
    validator(spec.components.schemas.BoolIntOrString)('-1', false);
  });

  test(`${name} preserves wire casing and distinguishes omitted, empty and null external IDs`, () => {
    validate(page({ guid: 'local://42' }));
    validate(page({ Guid: [] }));
    validate(page({ Guid: [{}] }));
    validate(page({ guid: 'plex://movie/example', Guid: [{ id: 'tmdb://42' }], rating: 7.5, Rating: [{ type: 'audience', value: 8 }] }));
    for (const item of [
      { guid: [] }, { Guid: 'tmdb://42' }, { Guid: [{ id: 42 }] }, { Guid: null }, { Guid: {} },
      { rating: [] }, { rating: '7.5' }, { Rating: 7.5 }, { Rating: [{ value: '8' }] },
    ]) validate(page(item), false);
  });
}

test('sparse detail and listing retain typed fields without requiring excluded attributes', () => {
  listing(page({ Genre: [{}], Media: [{ Part: [{ size: 1048576 }] }] }));
  listing(page({ Media: [{ Part: [{ size: 'large' }] }] }), false);
  detail(page({ Genre: [{ tag: 'Drama' }], Media: [{ id: 1, Part: [part] }] }));
  detail(page({ Guid: [{}], Genre: [{}], Media: [{ Part: [{ size: 1024, Stream: [{}, { title: 'Audio' }] }] }] }));
  detail(page({ Genre: [{ tag: 1 }] }), false);
  detail(page({ Media: [{ id: '1' }] }), false);
  detail(page({ Media: [{ Part: [{ size: 'large' }] }] }), false);
  detail(page({ Media: [{ Part: [{ key: false }] }] }), false);
  listing(page({ Guid: [{}], Media: [{ Part: [{ Stream: [{}] }] }] }));
  const full = validator(spec.components.schemas.Metadata);
  full({ Genre: [{}] }, false);
  full({ Media: [{ Part: [part] }] }, false);
  full({ Media: [{ id: 1, Part: [{ id: 2 }] }] }, false);
  full({ Media: [{ id: 1, Part: [{ key: part.key }] }] }, false);
});

test('expanded listing and detail streams retain type checks when identifiers are excluded', () => {
  const stream = { id: 3, streamType: 1, codec: 'h264', displayTitle: '1080p' };
  detail(withStream(stream));
  detail(withStream({ streamType: 1 }));
  detail(withStream({ id: 3 }));
  detail(withStream({ id: '3' }), false);
  detail(withStream({ streamType: 'audio' }), false);
  listing(withStream({ streamType: 1 }));
  listing(withStream({ id: 3 }));
  listing(withStream({ id: '3' }), false);
  listing(withStream({ streamType: 'audio' }), false);
  const full = validator(spec.components.schemas.Stream);
  full({ ...stream, key: '/library/streams/3' });
  full(stream, false);
});

test('listing and detail bandwidth expansion accept integers and decimal version strings', () => {
  const sample = deepAnalysisVersion => page({ Media: [{ id: 1, Part: [{ ...part, deepAnalysisVersion, requiredBandwidths: '8000,6000' }] }] });
  for (const validate of [listing, detail]) {
    validate(sample(2));
    validate(sample('2'));
    for (const invalid of ['2.0', 'v2', '', 2.5, false, null]) validate(sample(invalid), false);
  }
});

for (const path of [
  '/library/metadata/{id}/children', '/library/metadata/{id}/grandchildren',
  '/library/metadata/{ids}/allLeaves', '/library/sections/{sectionId}/allLeaves',
  '/library/collections/{collectionId}/items', '/hubs/sections/{sectionId}',
  '/library/sections/{sectionId}/recentlyAdded', '/library/sections/{sectionId}/newest',
  '/library/sections/{sectionId}/unwatched',
  '/library/sections/{sectionId}/search', '/library/recentlyAdded', '/library/all',
  '/hubs/home/recentlyAdded', '/hubs/search',
]) {
  test(`${path} accepts selected attributes without dropping type checks`, () => {
    const validate = jsonResponse(spec.paths[path].get);
    const response = item => path === '/hubs/sections/{sectionId}' || path === '/hubs/search'
      ? { MediaContainer: { Hub: [{ size: 1, Metadata: [item] }] } }
      : page(item);
    validate(response({ Guid: [{}], Role: [{}], Media: [{ Part: [{ size: 42 }] }] }));
    validate(response({ Media: [{ id: 1, Part: [{ ...part, deepAnalysisVersion: '2' }] }] }));
    validate(response({ Media: [{ id: 1, Part: [{ ...part, deepAnalysisVersion: 2 }] }] }));
    for (const invalid of [
      { Guid: [{ id: 42 }] }, { Role: [{ tag: true }] }, { Media: [{ id: '1' }] },
      { Media: [{ Part: [{ size: '42' }] }] }, { Media: [{ Part: [{ deepAnalysisVersion: 'v2' }] }] },
    ]) validate(response(invalid), false);
  });
}

test('unwatched selection preserves full non-Metadata items and existing rating and music types', () => {
  const unwatched = jsonResponse(spec.paths['/library/sections/{sectionId}/unwatched'].get);
  unwatched(page({ Rating: [{ tag: 'Example' }], musicAnalysisVersion: 2 }));
  unwatched(page({ Rating: [{}] }), false);
  unwatched(page({ musicAnalysisVersion: '2' }), false);
  for (const field of ['Directory', 'Photo', 'Video']) {
    unwatched({ MediaContainer: { [field]: [{ Media: [{ Part: [{ size: 42 }] }] }] } }, false);
  }
});

test('home recent results validate direct items and retain the grouped response', () => {
  const recent = jsonResponse(spec.paths['/hubs/home/recentlyAdded'].get);
  recent({ MediaContainer: { size: 0 } });
  recent({ MediaContainer: { Metadata: {} } }, false);
  recent({ MediaContainer: { Hub: [{ Metadata: [{ ratingKey: '11', type: 'movie' }] }] } });
  recent({ MediaContainer: { Hub: [{ Metadata: 'invalid' }] } }, false);
});

test('hub search scores are strings and can be omitted by field selection', () => {
  const search = jsonResponse(spec.paths['/hubs/search'].get);
  const match = item => ({ MediaContainer: { Hub: [{ Metadata: [item] }] } });
  search(match({ type: 'artist', score: '1.5' }));
  search(match({ type: 'artist' }));
  search(match({ score: 1.5 }), false);
  search(match({ score: null }), false);
});

for (const path of ['/library/metadata/{ids}/related', '/hubs/metadata/{metadataId}/related']) {
  test(`${path} accepts detail ratings and keyless streams inside each hub`, () => {
    const related = jsonResponse(spec.paths[path].get);
    const match = item => ({ MediaContainer: { librarySectionID: 1, Hub: [{ Metadata: [item] }] } });
    related(match({ rating: 7.5, Rating: [{ type: 'audience', value: 8.2 }], Producer: [{ tag: 'Example' }],
      Media: [{ id: 1, Part: [{ ...part, Stream: [{ id: 3, streamType: 1, codec: 'h264', displayTitle: 'Video' }] }] }],
    }));
    related(match({ Guid: [{}], Rating: [{ type: 'audience' }], Producer: [{}], Media: [{ Part: [{ Stream: [{}] }] }] }));
    related(match({ Rating: [{ value: '8.2' }] }), false);
    related(match({ Producer: [{ tag: 42 }] }), false);
    related(match({ Media: [{ Part: [{ Stream: [null] }] }] }), false);
    related({ MediaContainer: { size: 0, librarySectionID: 1 } });
  });
}

test('expanded browse streams may omit keys, IDs and types but keep bandwidths as strings', () => {
  for (const path of ['/library/sections/{sectionId}/allLeaves', '/library/metadata/{id}/children', '/library/metadata/{id}/grandchildren']) {
    const validate = jsonResponse(spec.paths[path].get);
    validate(withStream({ title: 'Audio' }));
    validate(withStream({ id: 3, streamType: 2, requiredBandwidths: '8000,4000' }));
    validate(withStream({ id: '3' }), false);
    validate(withStream({ streamType: 'audio' }), false);
    validate(withStream({ requiredBandwidths: [8000, 4000] }), false);
  }
});

test('children distinguish the numeric grandparent key on the page from item strings', () => {
  const children = jsonResponse(spec.paths['/library/metadata/{id}/children'].get);
  const result = (outer, inner) => ({ MediaContainer: {
    grandparentRatingKey: outer, Metadata: [{ grandparentRatingKey: inner }], Meta: { Type: [{ type: 'episode' }] },
  } });
  children(result(21, '21'));
  children(result('21', '21'), false);
  children(result(21, 21), false);
  children({ MediaContainer: { Meta: { Type: 'episode' } } }, false);
});

test('full folder and root hub items still require populated IDs and media', () => {
  const folder = jsonResponse(spec.paths['/library/sections/{sectionId}/folder'].get);
  const hubs = jsonResponse(spec.paths['/hubs'].get);
  for (const item of [{ Guid: [{}] }, { Genre: [{}] }, { Media: [{ Part: [{ size: 42 }] }] }]) {
    folder(page(item), false);
    hubs({ MediaContainer: { Hub: [{ Metadata: [item] }] } }, false);
  }
  folder(withStream({ id: 3, streamType: 1, displayTitle: 'Video', codec: 'h264' }), false);
  folder(page({ Media: [{ id: 1, Part: [{ ...part, deepAnalysisVersion: '2' }] }] }), false);
});

test('listing metadata keeps sparse query fields, sort selection and operators typed', () => {
  const result = Meta => ({ MediaContainer: { size: 0, Meta } });
  listing(result({
    Type: [{ type: 'movie', active: true, Field: [{ key: 'title', type: 'string' }],
      Filter: [{ filterType: 'string' }], Sort: [{ active: true, firstCharacterKey: '/library/sections/1/firstCharacter' }] }],
    FieldType: [{ type: 'string', Operator: [{ key: '=', title: 'Equals' }, {}] }],
  }));
  listing(result({ Type: [{ Field: [{}], Sort: [{}], Filter: [{}] }] }));
  for (const invalid of [
    { active: 1 }, { Filter: [{ filterType: 1 }] }, { Sort: [{ active: 'true' }] },
    { Field: [{ key: 42 }] }, { Field: {} }, { Sort: [{ firstCharacterKey: false }] },
  ]) listing(result({ Type: [invalid] }), false);
  listing(result({ FieldType: [{ Operator: [{ key: 1 }] }] }), false);
  listing(result({ FieldType: [{ Operator: {} }] }), false);
});

test('section filter types and first-character bucket sizes keep their wire types', () => {
  const filters = jsonResponse(spec.paths['/library/sections/{sectionId}/filters'].get);
  const index = jsonResponse(spec.paths['/library/sections/{sectionId}/firstCharacter'].get);
  const directory = entry => ({ MediaContainer: { size: 1, Directory: [entry] } });
  filters(directory({ filter: 'genre', filterType: 'string' }));
  filters(directory({ filterType: 1 }), false);
  index(directory({ title: 'A', key: 'A', size: 7 }));
  index(directory({ title: 'A', key: 'A', size: '7' }), false);
});

test('section filter pages distinguish string keys and links from numeric paging and Boolean cache hints', () => {
  const actor = jsonResponse(spec.paths['/library/sections/{sectionId}/actor'].get);
  const genre = jsonResponse(spec.paths['/library/sections/{sectionId}/genre'].get);
  const edition = jsonResponse(spec.paths['/library/sections/{sectionId}/editionTitle'].get);
  const codec = jsonResponse(spec.paths['/library/sections/{sectionId}/videoCodec'].get);
  const result = (entry, fields = {}) => ({ MediaContainer: { size: 1, offset: 0, Directory: [entry], ...fields } });
  const person = { key: '42', title: 'Example', thumb: '/fixture/portrait', fastKey: '/library/sections/1/all?actor=42' };
  actor(result(person, { title2: 'By Actor', nocache: true }));
  for (const change of [{ key: 42 }, { thumb: false }, { fastKey: [] }]) actor(result({ ...person, ...change }), false);
  for (const fields of [{ title2: 1 }, { nocache: 1 }, { offset: '0' }, { thumb: {} }]) actor(result(person, fields), false);
  genre(result({ key: '7', type: 'genre' }));
  genre(result({ key: '7', type: 1 }), false);
  edition({ MediaContainer: { size: 0 } });
  edition({ MediaContainer: { size: 0, Directory: null } }, false);
  codec(result({ key: 'h264', title: 'H.264' }, { title2: 'By Video Codec' }));
  codec(result({ key: 'h264' }, { title2: false }), false);
});

test('provider storage totals can be on the content feature or its directories', () => {
  const providers = jsonResponse(spec.paths['/media/providers'].get);
  const result = feature => ({ MediaContainer: { MediaProvider: [{ Feature: [{ type: 'content', ...feature }] }] } });
  providers(result({ Directory: [{ title: 'Library' }] }));
  providers(result({ durationTotal: 7200000, storageTotal: 4294967296, Directory: [{ storageTotal: 4294967296 }] }));
  providers(result({ storageTotal: '4294967296' }), false);
  providers(result({ durationTotal: 1.5 }), false);
  providers(result({ Directory: [{ storageTotal: false }] }), false);
});

test('protected session and metadata-provider reads distinguish HTML denial from a successful JSON response', () => {
  for (const path of ['/status/sessions', '/media/providers/metadata', '/media/providers/metadata/group']) {
    const operation = spec.paths[path].get;
    const denial = operation.responses[403];
    const body = denial.$ref ? spec.components.responses[denial.$ref.split('/').at(-1)] : denial;
    const html = validator(body.content['text/html'].schema);
    html('Forbidden');
    html({ MediaContainer: {} }, false);
    jsonResponse(operation)('Forbidden', false);
  }
});

test('movie grouping failures have a distinct HTML error response, not a JSON listing', () => {
  const error = spec.paths['/library/sections/{sectionId}/all'].get.responses[500];
  const html = validator(error.content['text/html'].schema);
  html('Internal Server Error');
  html(page({ type: 'movie' }), false);
  listing('Internal Server Error', false);
});

test('PMS shortcuts can return HTML 404 while the same library remains accessible', () => {
  const shortcuts = [
    '/library/metadata/{id}/parent', '/library/metadata/{id}/grandparent',
    ...['byYear', 'byDecade', 'byFolder', 'tags', 'hubs', 'movies', 'byResolution', 'byContentRating', 'firstCharacters']
      .map(suffix => `/library/sections/{sectionId}/${suffix}`),
  ];
  for (const path of shortcuts) {
    const responses = spec.paths[path].get.responses;
    const missing = responses[404];
    const error = missing.$ref ? spec.components.responses[missing.$ref.split('/').at(-1)] : missing;
    expect(Object.keys(error.content), path).toEqual(['text/html']);
    const html = validator(error.content['text/html'].schema);
    html('Not Found');
    html({ MediaContainer: {} }, false);
    jsonResponse(spec.paths[path].get)('Not Found', false);
  }
});

test('startup 503 responses use the maintenance envelope, not a media container', () => {
  const maintenance = jsonResponse(spec.paths['/'].get, 503);
  const response = { code: 503, title: 'Maintenance', status: 'Starting', state: 'genericStartup' };
  maintenance({ Response: response });
  maintenance({ Response: { ...response, progress: 100 } });
  maintenance({ Response: { ...response, progress: 101 } }, false);
  maintenance({ Response: { ...response, code: 200 } }, false);
  maintenance({ MediaContainer: response }, false);
});

test('plex.tv resources may omit either network flag but present flags must be booleans', () => {
  const operation = spec.paths['/resources'].get;
  const resources = jsonResponse(operation);
  const [{ dnsRebindingProtection, natLoopbackSupported, ...device }] = operation.responses[200].content['application/json'].example;
  resources([device]);
  resources([{ ...device, dnsRebindingProtection: false }]);
  resources([{ ...device, natLoopbackSupported: true }]);
  resources([{ ...device, dnsRebindingProtection, natLoopbackSupported }]);
  for (const flag of ['dnsRebindingProtection', 'natLoopbackSupported']) {
    for (const invalid of [null, 0, 'false']) resources([{ ...device, [flag]: invalid }], false);
  }
  const { connections, ...withoutConnections } = device;
  resources([withoutConnections], false);
});

test('a pending PIN can have null credentials, not arbitrary token or registration types', () => {
  const pin = jsonResponse(spec.paths['/pins/{pinId}'].get);
  pin({ id: 42, authToken: null, newRegistration: null });
  pin({ id: 42, authToken: 'example', newRegistration: false });
  pin({ id: 42, authToken: 123 }, false);
  pin({ id: 42, newRegistration: 'false' }, false);
});

for (const [path, method] of [['/users/signin', 'post'], ['/user', 'get']]) {
  test(`${path} preserves structured cloud errors on both 400 and 401`, () => {
    for (const status of [400, 401]) {
      const error = jsonResponse(spec.paths[path][method], status);
      error({ errors: [{ code: 1001, message: 'Example error', status }] });
      error({ errors: [{ code: '1001', status }] }, false);
      error({ errors: 'Example error' }, false);
    }
  });
}

// Drift 2.87 normalizes /api/users to the XML-only /api/users/ operation.
test('plex.tv /api/users without a trailing slash accepts JSON users and authentication errors', () => {
  const users = spec.paths['/users'].get;
  expect(users.servers.map(server => server.url)).toEqual(['https://plex.tv/api']);
  const list = jsonResponse(users);
  const viewer = {
    id: 3, title: 'Fixture Viewer', username: 'fixture-viewer', email: 'viewer@example.test',
    thumb: 'https://example.test/fixture.png', protected: 0, home: 1, allowTuners: 0, allowSync: 1,
    allowCameraUpload: 0, allowChannels: 0, allowSubtitleAdmin: 0, restricted: 1, Server: [],
  };
  const container = {
    friendlyName: 'Fixture Home', identifier: 'com.plexapp.plugins.myplex',
    machineIdentifier: 'synthetic-server', size: 1, totalSize: 1,
  };
  list({ MediaContainer: { ...container, User: [viewer] } });
  list({ MediaContainer: { ...container, User: [{ ...viewer, home: true }] } }, false);
  const unauthorized = jsonResponse(users, 401);
  unauthorized({ errors: [{ code: 1001, message: 'Unauthorized', status: 401 }] });
  unauthorized({ errors: 'Unauthorized' }, false);
});

test('legacy Plex resources, users and PIN responses remain XML-only', () => {
  for (const [path, method, status] of [['/api/resources', 'get', 200], ['/api/users/', 'get', 200], ['/pins.xml', 'post', 201]]) {
    expect(Object.keys(spec.paths[path][method].responses[status].content), path).toEqual(['application/xml']);
  }
});

test('view-state consent updates return 204 without a response body', () => {
  const result = spec.paths['/user/view_state_sync'].put.responses[204];
  expect(Object.keys(result.content ?? {})).toEqual([]);
});
