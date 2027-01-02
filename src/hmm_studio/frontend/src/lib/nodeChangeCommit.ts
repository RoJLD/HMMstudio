import type { Node, NodeChange } from "reactflow";

export interface NodeCommits {
  /** Finished drags (drop), keyed by node id → final position. */
  moved: Record<string, { x: number; y: number }>;
  /** Node ids removed in this batch. */
  removed: string[];
}

/**
 * Split a React Flow change batch into the side effects that must reach the
 * store: finished drags (so a multi-node move commits as ONE undo entry via
 * setPositions) and removals. In-flight drag frames (`dragging !== false`) are
 * intentionally ignored — they only update the local render mirror.
 *
 * React Flow's drop event carries `dragging: false` but no `position`: the
 * final one is read from `nodes`, the mirror the drag frames kept up to date.
 */
export function collectNodeCommits(changes: NodeChange[], nodes: Node[] = []): NodeCommits {
  const moved: Record<string, { x: number; y: number }> = {};
  const removed: string[] = [];
  for (const c of changes) {
    if (c.type === "position" && c.dragging === false) {
      const position = c.position ?? nodes.find((n) => n.id === c.id)?.position;
      if (position) moved[c.id] = position;
    } else if (c.type === "remove") {
      removed.push(c.id);
    }
  }
  return { moved, removed };
}
