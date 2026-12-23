// Pre-filled report links for filter-list maintainers, for a human to review and submit.
// Ported from the archived chirag127/filter-report Python CLI (MIT, same author).
// Nothing here sends a request: it only builds URLs and Markdown bodies.

const PROJECT_URL = 'https://github.com/chirag127/filter-observatory';

export const PREPARE_CATEGORIES = {
  ad: 'Advertisement / Ad element',
  tracker: 'Tracker / Analytics script',
  'cookie-popup': 'Cookie consent popup / GDPR banner',
  'social-share': 'Social share / Like button widget',
  'newsletter-popup': 'Newsletter / email capture popup',
  annoyance: 'General annoyance',
  paywall: 'Soft paywall / ad-block detector',
};

const platform = (id, name, repo, issueType, baseUrl, notes, accepts) =>
  Object.freeze({ id, name, repo, issueType, baseUrl, notes, accepts: Object.freeze(accepts) });

export const PLATFORMS = Object.freeze({
  uassets: platform(
    'uassets',
    'uBlock uAssets',
    'uBlockOrigin/uAssets',
    'github_issues',
    'https://github.com/uBlockOrigin/uAssets/issues/new',
    'Requires prerequisite checkboxes; pre-fill title and body only.',
    ['ad', 'tracker', 'cookie-popup', 'annoyance', 'social-share'],
  ),
  adguard: platform(
    'adguard',
    'AdGuard Filters',
    'AdguardTeam/AdguardFilters',
    'github_issues',
    'https://github.com/AdguardTeam/AdguardFilters/issues/new',
    'AdGuard issue tracker; pick the correct category in the title.',
    ['ad', 'tracker', 'cookie-popup', 'annoyance', 'social-share', 'newsletter-popup', 'paywall'],
  ),
  easylist: platform(
    'easylist',
    'EasyList',
    'easylist/easylist',
    'github_issues',
    'https://github.com/easylist/easylist/issues/new',
    'EasyList and Fanboy Annoyances share this tracker.',
    ['ad', 'tracker', 'annoyance'],
  ),
  fanboy: platform(
    'fanboy',
    'Fanboy Annoyances',
    'easylist/easylist',
    'github_issues',
    'https://github.com/easylist/easylist/issues/new',
    'Fanboy lists are maintained via the EasyList issue tracker.',
    ['cookie-popup', 'annoyance', 'social-share', 'newsletter-popup'],
  ),
  brave: platform(
    'brave',
    'Brave adblock-lists',
    'brave/adblock-lists',
    'github_issues',
    'https://github.com/brave/adblock-lists/issues/new',
    'Brave browser default filter list.',
    ['ad', 'tracker', 'annoyance'],
  ),
  adfilt: platform(
    'adfilt',
    'DandelionSprout/adfilt',
    'DandelionSprout/adfilt',
    'github_discussions',
    'https://github.com/DandelionSprout/adfilt/discussions/new',
    'Uses GitHub Discussions, not Issues. Select the category after opening.',
    ['ad', 'tracker', 'cookie-popup', 'annoyance', 'social-share', 'newsletter-popup'],
  ),
  peterlowe: platform(
    'peterlowe',
    "Peter Lowe's List",
    '',
    'web_form',
    'https://pgl.yoyo.org/adservers/report.php',
    'Web form; the browser opens the report page.',
    ['ad', 'tracker'],
  ),
  ph00lt0: platform(
    'ph00lt0',
    'ph00lt0/blocklist',
    'ph00lt0/blocklist',
    'github_issues',
    'https://github.com/ph00lt0/blocklist/issues/new',
    'Community blocklist.',
    ['ad', 'tracker', 'annoyance'],
  ),
});

const fail = (code, message) => Object.assign(new Error(message), { code });

function pageUrl(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw fail('invalid_url', 'URL must be an absolute http or https address');
  }
  if (!['http:', 'https:'].includes(url.protocol))
    throw fail('invalid_url', 'URL must be an absolute http or https address');
  if (url.username || url.password)
    throw fail('invalid_url', 'URL must not contain a username or password');
  return url;
}

function category(value) {
  if (!Object.hasOwn(PREPARE_CATEGORIES, value))
    throw fail(
      'invalid_category',
      `Category must be one of: ${Object.keys(PREPARE_CATEGORIES).join(', ')}`,
    );
  return value;
}

export function parsePlatforms(value = 'uassets,adguard') {
  const ids = String(value)
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);
  const unknown = ids.filter((id) => !Object.hasOwn(PLATFORMS, id));
  if (unknown.length)
    throw fail('unknown_platform', `Unknown platform(s): ${unknown.join(', ')}; run platforms`);
  if (!ids.length) throw fail('unknown_platform', 'At least one platform is required');
  return ids;
}

const footer = (text) => `_Report prepared with [filter-observatory](${PROJECT_URL}). ${text}_`;

function genericBody(url, label, selector, screenshot, notes) {
  const lines = ['## Problem description', '', `**URL:** ${url}`, `**Category:** ${label}`, ''];
  if (selector) lines.push(`**Element selector:** \`${selector}\``, '');
  if (screenshot) lines.push(`**Screenshot:** ${screenshot}`, '');
  lines.push(
    '## Steps to reproduce',
    '',
    '1. Open the URL above.',
    '2. Observe the element/behaviour described.',
    '',
    '## Expected behaviour',
    '',
    'Element/script should be blocked or hidden.',
    '',
    '## Additional context',
    '',
    footer('Submitted by a human reviewer.'),
  );
  if (notes) lines.push('', `> Note: ${notes}`);
  return lines.join('\n');
}

function uassetsBody(url, label, domain, selector) {
  const lines = [
    '<!--',
    '  Please complete the checklist below before submitting.',
    '  Remove items that are not applicable.',
    '-->',
    '',
    '### Checklist',
    '',
    '- [ ] I have read the [documentation](https://github.com/uBlockOrigin/uAssets/blob/master/CONTRIBUTING.md)',
    '- [ ] I have verified the issue is reproducible with only uBlock Origin enabled',
    '- [ ] I have searched for existing issues',
    '',
    '### Problem description',
    '',
    `**URL:** ${url}`,
    `**Category:** ${label}`,
    `**Domain:** ${domain}`,
    '',
  ];
  if (selector) lines.push(`**Element selector:** \`${selector}\``, '');
  lines.push(
    '### Expected behaviour',
    '',
    'Element should be blocked or hidden by the filter list.',
    '',
    footer('Human reviewer submitting.'),
  );
  return lines.join('\n');
}

export function prepareReport(url, categoryId, platformId, { selector, screenshot } = {}) {
  const page = pageUrl(url);
  const label = PREPARE_CATEGORIES[category(categoryId)];
  if (!Object.hasOwn(PLATFORMS, platformId))
    throw fail('unknown_platform', `Unknown platform: ${platformId}`);
  const p = PLATFORMS[platformId];
  const domain = page.host;
  const title = `[${label}] ${domain}`;
  const body =
    platformId === 'uassets'
      ? uassetsBody(url, label, domain, selector)
      : genericBody(url, label, selector, screenshot, p.notes);
  const params =
    p.issueType === 'web_form'
      ? { site: domain }
      : p.issueType === 'github_discussions'
        ? { title, body, category: 'General' }
        : { title, body };
  return {
    platformId,
    platformName: p.name,
    issueType: p.issueType,
    accepted: p.accepts.includes(categoryId),
    title,
    body,
    openUrl: `${p.baseUrl}?${new URLSearchParams(params)}`,
  };
}

export function prepareReports(url, categoryId, platformIds, options) {
  return platformIds.map((id) => prepareReport(url, categoryId, id, options));
}

export function ruleFor(value, type = 'block') {
  const host = String(value)
    .trim()
    .replace(/^https?:\/\//i, '')
    .split(/[/?#]/)[0];
  if (!/^[A-Za-z0-9.-]+$/.test(host) || !host.includes('.'))
    throw fail('invalid_domain', 'Domain must be a host name such as ads.example.com');
  if (type === 'block') return `||${host}^`;
  if (type === 'block-csp') return `||${host}^$csp=script-src 'none'`;
  throw fail('invalid_rule_type', 'Rule type must be block or block-csp');
}
