import { expect, test } from 'bun:test';
import { createHash } from 'node:crypto';
import { lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Pin bytes rather than guessing which free-text fields might contain personal data.
const reviewed = {
  pms: {
    'facets.har': '871d2e1abfd7a71ec1fae4fc2333a1be42d72139dfbfb1cf716eeeb476f5d547',
    'includeOptionalFields.har': '790443160ede0f3d9b24816049606ab648bbe9abf8daf10a8558955c4241dd30',
    'library.har': 'bec279c35f1a3319e2f289399be11c53659a045ea6916bb0010c41736a5934f8',
    'metadata.har': 'eeb3f8d1b12dac016fec666384a9dfe12d98daa13020937b876ab5f909701d79',
    'mutations.har': '4a44558df235af8817369d3e8eea4638d51ffdf112f01767c46550bc9b33d658',
    'observed-1.43.6.har': 'b475d2ef5cc1775ff92cf16d1e4a2e10f8a310453f7983ec9bfb6411dac6ea5c',
    'observed-browse-1.43.6.har': '721487c1311e8dc94bccdb8eceaca11adc2373e2bfec203023521027fa5c5419',
    'observed-detail-shortcuts-1.43.6.har': '595d03ab7a333ab71413771fd4a590b9dfee6c7452fe22734595ac3b8beabd32',
    'observed-discovery-1.43.6.har': 'ca167c5db460e5ed2fb873d2744d8b0d540ddc1a064fd7416404bb4b9b30bce0',
    'observed-facets-1.43.6.har': 'd383b656b74ea8e9fa4d709fb6d2b5a52504efbba08f34dc83908239c8fada7a',
    'observed-filter-flags-1.43.6.har': 'd1f8c1e58702e6ae7fa161b40078c267dd44145b43039e3eab74d3d589c9eb64',
    'observed-filter-pages-1.43.6.har': '530ac9edb2e5fdb725ea0506210979fca3157cebc683f1136a37069a5fae363e',
    'observed-filter-queries-1.43.6.har': 'b658f8f8fe5b7da1327fcc5b8f0c727ae8b0185151f78cfae1382d9493f0af54',
    'observed-filter-values-1.43.6.har': 'a7aa46ca898816bd54676127e4275e15aa12dc212281e183de57e02e0b07be23',
    'observed-hubs-1.43.6.har': '0a5e9a0251ddd3674242c3ed31f36cf65751074f8be3e7a1b6916449aa9723a5',
    'observed-index-1.43.6.har': '6ff774c0ee1de119c55a9c4b509deb537efd31e6cd72ae28b7604cfa14dcb883',
    'observed-navigation-1.43.6.har': '95487866ee668e824e2cca57c5376bbeed4420ea27b21416fa4f8db9a35baa3e',
    'observed-pages-1.43.6.har': '46550fb01da07a54710c1f1f55292a499b7f940b29de967508b976bc78972ef8',
    'observed-recent-1.43.6.har': '568c6b4ca351d14a5e7d9746e6573d63477cf6dc6077204e9489f107da0ed08c',
    'observed-search-1.43.6.har': 'c11b8be2181b3f150338b3f163b0bf6ea1f7cb58af8222ec0fb2e1d2883e8f20',
    'observed-selectors-1.43.6.har': 'f2baf42b130f8e8c064480cafbbc6b640c507a445855ba85de87482397324041',
    'observed-typed-1.43.6.har': 'fa6b41da03a9a463a61ad23c1107027423df13f6a109be82f444ee71d5e142f7',
    'playback.har': '174d89cc8684ecfdcecf282127fde10d31428960e598faa69c57054f9740ddbc',
    'providers.har': 'f557d23e35bb1dadc966d37b2191536a3767c2b82ea726b2e6028740cf2e1e18',
    'sections.har': '2eab8776ec405151efa8997d18546114e137d39f1f1f029d759294b35feb0da2',
    'server.har': '284abce41c69813d0aed641d2e983f3a3b1992e32718e92f675bbfbb2258d257',
    'television.har': '8ee53d377faba170af3c8f78bee6f0329b31b00c584d9bed02aeac2564bfe142',
  },
  cloud: {
    'plex.har': '54c34bfe6c2c53e5e2270bb4918db7f1633b14b405b4944b2da5aecf3d8674d1',
    'services.har': 'ce12ba5ecb0cac0fe7d6b797ef63f0f6cef485c881f218f273bd34a7ea1df3fa',
  },
};

function checkDirectory(path, allowed) {
  if (!lstatSync(path).isDirectory()) throw new Error('Fixture directory cannot be a link');
  const entries = readdirSync(path);
  if (entries.length !== Object.keys(allowed).length || entries.some(name => !Object.hasOwn(allowed, name))) {
    throw new Error('Unexpected or missing fixture. Keep captures outside the repository.');
  }
}

function checkCorpus(root, manifest) {
  if (lstatSync(`${root}/pending`, { throwIfNoEntry: false })) {
    checkDirectory(`${root}/pending`, {});
    checkDirectory(root, { ...manifest, pending: {} });
  } else {
    checkDirectory(root, manifest);
  }
  for (const [service, files] of Object.entries(manifest)) {
    const directory = `${root}/${service}`;
    checkDirectory(directory, files);
    for (const [name, digest] of Object.entries(files)) {
      const path = `${directory}/${name}`;
      if (!lstatSync(path).isFile()) throw new Error(`${path} must be a regular file`);
      const actual = createHash('sha256').update(readFileSync(path)).digest('hex');
      if (actual !== digest) throw new Error(`Review ${path} for private data before changing its approved checksum`);
    }
  }
}

test('only approved synthetic and anonymized fixtures are present', () => {
  checkCorpus('tests/fixtures', reviewed);
});

test('unexpected files, edits and symlinks are rejected without logging untrusted input', () => {
  const root = mkdtempSync(join(tmpdir(), 'openplex-fixtures-'));
  try {
    const manifest = { pms: { 'approved.har': reviewed.pms['library.har'] } };
    mkdirSync(join(root, 'pms'));
    const file = join(root, 'pms', 'approved.har');
    writeFileSync(file, 'fictional private content');
    expect(() => checkCorpus(root, manifest)).toThrow('Review ');
    writeFileSync(join(root, 'unknown.har'), 'unexpected');
    expect(() => checkCorpus(root, manifest)).toThrow('Unexpected or missing fixture');
    rmSync(join(root, 'unknown.har'));
    const pending = join(root, 'pending');
    mkdirSync(pending);
    expect(() => checkCorpus(root, manifest)).toThrow('Review ');
    writeFileSync(join(pending, 'unapproved.har'), 'unexpected');
    expect(() => checkCorpus(root, manifest)).toThrow('Unexpected or missing fixture');
    rmSync(pending, { recursive: true });
    rmSync(file);
    symlinkSync('unknown.har', file);
    expect(() => checkCorpus(root, manifest)).toThrow('must be a regular file');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
