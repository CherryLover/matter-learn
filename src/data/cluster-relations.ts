/**
 * Cluster ↔ 设备类型的关系，以及由此推出的「相关 Cluster」。
 *
 * 数据来自 device-type-clusters.json（scripts/gen-matter-spec.py 生成），只在构建时使用，
 * 不要从 React 组件里引用，免得把整张表打进前端包。
 */
import relations from './device-type-clusters.json';
import zhClusterIndex from '../i18n/zh/pages/cluster-index';

type Usage = { required: string[]; optional: string[] };
const USAGE = relations as Record<string, Usage>;
const RELATED_LIMIT = 6;

// ── 站内手册页：ID ↔ slug ↔ 分类 ─────────────────────────────────────────
const manual = zhClusterIndex.categories.flatMap((cat) =>
  cat.clusters.map((c) => ({
    id: hexKey(c.id),
    slug: c.href.replace(/^\/clusters\/|\/$/g, ''),
    category: cat.key as string,
  })),
);

function hexKey(id: string): string {
  return '0x' + parseInt(id, 16).toString(16).toUpperCase().padStart(4, '0');
}

export function clusterIdOfSlug(slug: string): string {
  const hit = manual.find((m) => m.slug === slug);
  if (!hit) throw new Error(`cluster-index 里没有 ${slug}，无法生成相关内容`);
  return hit.id;
}

// ── 设备类型 ─────────────────────────────────────────────────────────────
/** 哪些设备类型支持这个 Cluster（服务端），分必备与可选 */
export function deviceTypesUsing(clusterId: string): Usage {
  const pick = (kind: keyof Usage) => Object.keys(USAGE).filter((d) => USAGE[d][kind].includes(clusterId));
  return { required: pick('required'), optional: pick('optional') };
}

export function requiredClusters(deviceTypeId: string): string[] {
  return USAGE[deviceTypeId]?.required ?? [];
}

// ── 相关 Cluster ─────────────────────────────────────────────────────────
const devicesOf = new Map(
  manual.map((m) => {
    const u = deviceTypesUsing(m.id);
    return [m.id, new Set([...u.required, ...u.optional])];
  }),
);

/** 相关度 = 共同出现的设备类型占比（Jaccard），同分类加 0.2：常装在同一台设备上的优先，其次是同类 */
export function relatedClusters(clusterId: string): string[] {
  const self = manual.find((m) => m.id === clusterId)!;
  const mine = devicesOf.get(clusterId)!;
  const score = (m: (typeof manual)[number]) => {
    const theirs = devicesOf.get(m.id)!;
    const shared = [...mine].filter((d) => theirs.has(d)).length;
    const overlap = shared ? shared / (mine.size + theirs.size - shared) : 0;
    return overlap + (m.category === self.category ? 0.2 : 0);
  };
  return manual
    .filter((m) => m.id !== clusterId)
    .map((m) => ({ id: m.id, score: score(m) }))
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, RELATED_LIMIT)
    .map((m) => m.id);
}
