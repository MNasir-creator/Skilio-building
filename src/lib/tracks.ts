import { trackNodes, type CareerTrack, type TrackNode } from "@/config/tracks";

/** What the track page needs to know about one learning path. */
export interface TrackPathInfo {
  slug: string;
  title: string;
  lessonIds: string[];
}

export type TrackStatus = "done" | "in-progress" | "not-started" | "coming-soon";

export interface TrackTreeNode {
  path: string;
  why: string;
  /** Path title from the database; falls back to the slug when unpublished. */
  title: string;
  /** False when the path is not published yet: shown, but not linked. */
  available: boolean;
  done: number;
  total: number;
  status: TrackStatus;
  /** True for the one course the learner should open next. */
  isNext: boolean;
  /** Title of the parent course (null for the first course). */
  after: string | null;
  children: TrackTreeNode[];
}

export interface TrackTree {
  root: TrackTreeNode;
  courses: number;
  done: number;
  total: number;
  next: TrackTreeNode | null;
}

function statusOf(available: boolean, done: number, total: number): TrackStatus {
  if (!available || total === 0) return "coming-soon";
  if (done >= total) return "done";
  return done > 0 ? "in-progress" : "not-started";
}

/**
 * Joins a track's config with the published paths and the learner's completed
 * lessons. The next course is the first one, parents before children, that is
 * not finished and whose parent is finished (or that the learner has started).
 */
export function buildTrackTree(
  track: CareerTrack,
  paths: readonly TrackPathInfo[],
  completed: ReadonlySet<string>,
): TrackTree {
  const bySlug = new Map(paths.map((p) => [p.slug, p]));

  const build = (node: TrackNode, parent: TrackTreeNode | null): TrackTreeNode => {
    const info = bySlug.get(node.path);
    const total = info?.lessonIds.length ?? 0;
    const done = info ? info.lessonIds.filter((id) => completed.has(id)).length : 0;
    const built: TrackTreeNode = {
      path: node.path,
      why: node.why,
      title: info?.title ?? node.path,
      available: Boolean(info) && total > 0,
      done,
      total,
      status: statusOf(Boolean(info), done, total),
      isNext: false,
      after: parent?.title ?? null,
      children: [],
    };
    built.children = (node.children ?? []).map((child) => build(child, built));
    return built;
  };

  const root = build(track.root, null);
  // Every node, parents before children, with whether its parent is finished.
  const flat: { node: TrackTreeNode; parentDone: boolean }[] = [];
  const walk = (node: TrackTreeNode, parentDone: boolean) => {
    flat.push({ node, parentDone });
    for (const child of node.children) walk(child, node.status === "done");
  };
  walk(root, true);

  const next =
    flat.find((f) => f.node.status === "in-progress")?.node ??
    flat.find((f) => f.node.status === "not-started" && f.parentDone)?.node ??
    null;
  if (next) next.isNext = true;

  return {
    root,
    courses: trackNodes(track.root).length,
    done: flat.reduce((s, f) => s + f.node.done, 0),
    total: flat.reduce((s, f) => s + f.node.total, 0),
    next,
  };
}
