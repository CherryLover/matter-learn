/**
 * sitemap 的 lastmod：取页面「内容文件」最后一次提交的时间，而不是构建时间。
 *
 * Google 只在 lastmod 可信时才会参考它，所以：
 * - 只看内容和数据文件，改样式、改模板不算更新；
 * - Cluster 详情页只看自己那一段（git blame），同文件里别的 Cluster 改了不算；
 * - 拿不到可靠时间时（没有完整 git 历史）宁可不写，也不写错的。
 */
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }).trim();

const SPEC = 'src/data/matter-spec.json';
const RELATIONS = 'src/data/device-type-clusters.json';

// ── 页面路径（去掉语言前缀）→ 内容文件；{lang} 会替换成 zh / en ─────────
const page = (name) => `src/i18n/{lang}/pages/${name}.ts`;
const SOURCES = {
  '': [page('home')],
  clusters: [page('cluster-index'), SPEC],
  compare: [page('compare')],
  concepts: [page('concepts-content')],
  faq: [page('faq')],
  'hub-bridge-border-router': [page('hub-bridge-border-router')],
  resources: [page('resources')],
  roadmap: [page('roadmap')],
  sdk: [page('sdk')],
  'sdk/android': [page('sdk')],
  'sdk/ios': [page('sdk')],
  'sdk/web': [page('sdk')],
  'thread-vs-wifi': [page('thread-vs-wifi')],
  'tools/id-lookup': [page('id-lookup'), SPEC, RELATIONS],
  'tools/json-parser': [page('tools')],
};

// ── 完整历史：Cloudflare Pages 和 GitHub Actions 默认只拉最近一次提交 ────
function ensureHistory() {
  try {
    if (git('rev-parse', '--is-shallow-repository') === 'true') git('fetch', '--unshallow', '--quiet');
    return git('rev-parse', '--is-shallow-repository') === 'false';
  } catch {
    console.warn('[lastmod] 没有完整的 git 历史，sitemap 不写 lastmod');
    return false;
  }
}

const commitTimes = new Map();
function committedAt(file) {
  if (!commitTimes.has(file)) commitTimes.set(file, Number(git('log', '-1', '--format=%ct', '--', file)) || 0);
  return commitTimes.get(file);
}

/** 一个分类文件里每个 Cluster 段落的最后修改时间：{ slug: 秒 } */
function clusterTimes(file) {
  const times = {};
  let slug, at;
  for (const line of git('blame', '--line-porcelain', '--', file).split('\n')) {
    if (line.startsWith('committer-time ')) at = Number(line.slice(15));
    if (!line.startsWith('\t')) continue;
    slug = line.match(/^\t {2}'?([a-z0-9-]+)'?: \{$/)?.[1] ?? slug;
    if (slug) times[slug] = Math.max(times[slug] ?? 0, at);
  }
  return times;
}

const hasHistory = ensureHistory();
const clusters = {};
function clusterTime(lang, slug) {
  const dir = `src/i18n/${lang}/clusters`;
  clusters[lang] ??= Object.assign({}, ...readdirSync(dir).map((f) => clusterTimes(`${dir}/${f}`)));
  return Math.max(clusters[lang][slug] ?? 0, committedAt(RELATIONS));
}

/** @param {string} pathname 例如 /en/clusters/on-off/ */
export function lastmodOf(pathname) {
  if (!hasHistory) return undefined;
  const [lang, ...rest] = pathname.split('/').filter(Boolean);
  const path = rest.join('/');
  if (path.startsWith('clusters/')) return iso(clusterTime(lang, rest[1]));
  if (!SOURCES[path]) throw new Error(`[lastmod] 新页面 ${pathname} 还没登记内容文件，请补到 scripts/lastmod.mjs 的 SOURCES`);
  return iso(Math.max(...SOURCES[path].map((f) => committedAt(f.replace('{lang}', lang)))));
}

const iso = (seconds) => (seconds ? new Date(seconds * 1000).toISOString() : undefined);
