// Offline coverage for maintainer report preparation; nothing is ever submitted.
// Cases ported from the archived chirag127/filter-report pytest suite.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  PLATFORMS,
  parsePlatforms,
  prepareReport,
  prepareReports,
  ruleFor,
} from '../src/prepare.mjs';

const cli = fileURLToPath(new URL('../src/cli.mjs', import.meta.url));

test('each platform keeps its destination and URL-encoded payload', () => {
  const url = 'https://example.com/article?one=1&two=2#details';
  for (const [id, platform] of Object.entries(PLATFORMS)) {
    const report = prepareReport(url, 'ad', id, { selector: '#banner' });
    const destination = new URL(report.openUrl);
    const expected = new URL(platform.baseUrl);
    assert.equal(destination.origin + destination.pathname, expected.origin + expected.pathname);
    assert.equal(report.platformId, id);
    const params = Object.fromEntries(destination.searchParams);
    if (platform.issueType === 'web_form') assert.deepEqual(params, { site: 'example.com' });
    else {
      assert.equal(params.title, report.title);
      assert.equal(params.body, report.body);
      assert.ok(params.body.includes(url));
      assert.ok(params.body.includes('#banner'));
    }
    if (platform.issueType === 'github_discussions') assert.equal(params.category, 'General');
  }
});

test('uAssets checklist stays unchecked for human confirmation', () => {
  const { body } = prepareReport('https://example.com', 'tracker', 'uassets');
  assert.ok(
    body.includes(
      '- [ ] I have read the [documentation](https://github.com/uBlockOrigin/uAssets/blob/master/CONTRIBUTING.md)',
    ),
  );
  assert.ok(body.includes('- [ ] I have verified'));
  assert.ok(body.includes('- [ ] I have searched'));
  assert.equal(body.toLowerCase().includes('- [x]'), false);
});

test('generic report keeps the screenshot URL and its query', () => {
  const screenshot = 'https://example.com/screenshot.png?x=1&y=2';
  const report = prepareReport('https://example.com', 'ad', 'adguard', { screenshot });
  assert.ok(new URL(report.openUrl).searchParams.get('body').includes(screenshot));
});

test('reports keep the requested platform order and flag unaccepted categories', () => {
  const ids = ['brave', 'adguard', 'easylist'];
  const reports = prepareReports('https://example.com', 'paywall', ids);
  assert.deepEqual(
    reports.map((report) => report.platformId),
    ids,
  );
  assert.deepEqual(
    reports.map((report) => report.accepted),
    [false, true, false],
  );
});

test('unknown platforms, categories and non-web URLs are rejected', () => {
  assert.throws(() => parsePlatforms('adguard,nope'), { code: 'unknown_platform' });
  assert.throws(() => parsePlatforms(' , '), { code: 'unknown_platform' });
  assert.throws(() => prepareReport('https://example.com', 'ad', 'nope'), {
    code: 'unknown_platform',
  });
  assert.throws(() => prepareReport('https://example.com', 'nope', 'adguard'), {
    code: 'invalid_category',
  });
  assert.throws(() => prepareReport('file:///etc/hosts', 'ad', 'adguard'), {
    code: 'invalid_url',
  });
});

for (const [name, userinfo] of [
  ['username only', 'synthetic-user'],
  ['password only', ':synthetic-password'],
  ['username and password', 'synthetic-user:synthetic-password'],
  ['percent-encoded userinfo', 'synthetic%40user:synthetic%3Apassword'],
]) {
  test(`credential-bearing page URLs are rejected: ${name}`, () => {
    for (const protocol of ['http:', 'https:']) {
      const url = `${protocol}//${userinfo}@example.com/article?one=1&two=2#details`;
      for (const id of Object.keys(PLATFORMS)) {
        assert.throws(() => prepareReport(url, 'ad', id), { code: 'invalid_url' });
      }
      assert.throws(() => prepareReports(url, 'ad', ['uassets', 'adguard']), {
        code: 'invalid_url',
      });
    }
  });
}

test('CLI rejects credential-bearing page URLs without emitting reports or credentials', () => {
  const result = spawnSync(
    process.execPath,
    [cli, 'prepare', 'https://synthetic-user:synthetic-password@example.com', '--category', 'ad'],
    { encoding: 'utf8', timeout: 20000 },
  );
  assert.equal(result.status, 1);
  assert.equal(result.stdout, '');
  assert.equal(JSON.parse(result.stderr).error, 'invalid_url');
  assert.equal(result.stderr.includes('synthetic-user'), false);
  assert.equal(result.stderr.includes('synthetic-password'), false);
});

test('rule generation keeps every hostname character', () => {
  assert.equal(ruleFor('shop.example.com'), '||shop.example.com^');
  assert.equal(ruleFor('https://shop.example.com/path'), '||shop.example.com^');
  assert.equal(ruleFor('http://tools.example.com/path'), '||tools.example.com^');
  assert.equal(ruleFor('ads.example.com', 'block-csp'), "||ads.example.com^$csp=script-src 'none'");
  assert.throws(() => ruleFor('not a host'), { code: 'invalid_domain' });
  assert.throws(() => ruleFor('ads.example.com', 'hide'), { code: 'invalid_rule_type' });
});

test('CLI prepare, platforms and rule need no state directory', () => {
  const raw = (...args) =>
    execFileSync(process.execPath, [cli, ...args], { encoding: 'utf8', timeout: 20000 });
  const run = (...args) => JSON.parse(raw(...args));
  const reports = run('prepare', 'https://example.com', '--category', 'cookie-popup');
  assert.deepEqual(
    reports.map((report) => report.platformId),
    ['uassets', 'adguard'],
  );
  assert.equal(run('platforms').length, Object.keys(PLATFORMS).length);
  assert.equal(raw('rule', 'https://ads.example.com/x').trim(), '||ads.example.com^');
  const bad = spawnSync(process.execPath, [cli, 'prepare', 'https://example.com'], {
    encoding: 'utf8',
    timeout: 20000,
  });
  assert.equal(bad.status, 1);
});
