import type { MainView } from "@/types/views";
import type { NavigationNode } from "./navigation.types";

type NavigationPermissions = { canWrite: boolean; isAdmin: boolean };

export function visibleNavigation(
  nodes: readonly NavigationNode[],
  permissions: NavigationPermissions
): NavigationNode[] {
  return nodes.flatMap((node): NavigationNode[] => {
    if (node.adminOnly && !permissions.isAdmin) return [];
    if (node.writeOnly && !permissions.canWrite) return [];
    if (node.kind !== "group") return [node];
    const children = visibleNavigation(node.children, permissions);
    return children.length ? [{ ...node, children }] : [];
  });
}

export function containsActiveView(node: NavigationNode, activeView: MainView): boolean {
  if (node.kind === "view") return node.view === activeView;
  return (
    node.kind === "group" && node.children.some((child) => containsActiveView(child, activeView))
  );
}
