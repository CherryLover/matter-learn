## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## 架构约定（SEO 与数据）

- `scripts/gen-matter-spec.py` → `src/data/matter-spec.json`（ID 表，前端查询工具也用）与 `src/data/device-type-clusters.json`（设备类型 ↔ Cluster，只在构建时用）。两个 JSON 都不要手改。
- `src/data/cluster-relations.ts`：由上面的关系算出「哪些设备支持」和「相关 Cluster」；`src/components/ClusterRelations.astro` 负责展示在每个 Cluster 详情页底部，不需要在内容里手写。
- `scripts/lastmod.mjs`：sitemap 的 lastmod 取内容文件的提交时间，改样式和模板不算更新。**新增页面时要在它的 `SOURCES` 里登记内容文件**，否则构建会报错。
- 改完页面跑 `npm test`：它会构建全站、跑 `scripts/seo-audit.py`，并检查 sitemap 与各张 ID 表；`.gstack/pregate.json` 把源码改动映射到这组测试。
