/**
 * 构建产物检查：先构建一次，再看搜索引擎和读者真正拿到的页面。
 * 运行：npm test
 */
import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const html = (path) => readFileSync(`dist/${path}/index.html`, 'utf8');
const section = (page, from, to) => page.slice(page.indexOf(`id="${from}"`), page.indexOf(`id="${to}"`));

before(() => execFileSync('npm', ['run', 'build'], { stdio: 'pipe' }));

test('全站 SEO 体检没有错误', () => {
  execFileSync('python3', ['scripts/seo-audit.py'], { stdio: 'pipe' });
});

test('sitemap 每个页面都有 lastmod，且不是统一的构建时间', () => {
  const xml = readFileSync('dist/sitemap-0.xml', 'utf8');
  const dates = [...xml.matchAll(/<lastmod>(.*?)<\/lastmod>/g)].map((m) => m[1]);
  assert.equal(dates.length, xml.match(/<loc>/g).length);
  assert.ok(new Set(dates).size > 1);
});

test('Cluster 页列出支持它的设备，不把只负责控制的遥控器算进去', () => {
  const devices = section(html('en/clusters/on-off'), 'device-types', 'related-clusters');
  assert.match(devices, /Dimmable Light/);
  assert.doesNotMatch(devices, /Video Remote Control|Dimmer Switch/);
});

test('Cluster 总表和设备类型表完整，并链接到手册页', () => {
  const spec = JSON.parse(readFileSync('src/data/matter-spec.json', 'utf8'));
  for (const lang of ['zh', 'en']) {
    const ids = section(html(`${lang}/clusters`), 'all-ids', 'how-to-read');
    for (const c of spec.clusters) assert.ok(ids.includes(`<code>${c.id}</code>`), c.id);
    assert.ok(ids.includes(`href="/${lang}/clusters/door-lock/"`));
    const lookup = html(`${lang}/tools/id-lookup`);
    for (const d of spec.deviceTypes) assert.ok(lookup.includes(`id="device-${d.id}"`), d.id);
  }
});
