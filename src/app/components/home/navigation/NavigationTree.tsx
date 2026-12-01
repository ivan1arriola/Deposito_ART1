"use client";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/Tooltip";
import type { MainView } from "@/types/views";
import { NavigationButton } from "./NavigationButton";
import { NavigationGroup } from "./NavigationGroup";
import { containsActiveView } from "./navigation.tree";
import type { NavigationNode } from "./navigation.types";

type TreeProps = {
  nodes: readonly NavigationNode[];
  activeView: MainView;
  collapsed: boolean;
  onSelectView: (view: MainView) => void;
  nested?: boolean;
};

export function NavigationTree({ nodes, ...props }: TreeProps) {
  return nodes.map((node) => <NavigationEntry key={node.id} node={node} {...props} />);
}

function NavigationEntry({
  node,
  activeView,
  collapsed,
  onSelectView,
  nested = false,
}: Omit<TreeProps, "nodes"> & { node: NavigationNode }) {
  if (node.kind === "group") {
    return (
      <NavigationGroup
        title={node.label}
        icon={node.icon}
        collapsed={collapsed && !nested}
        highlighted={node.highlighted}
        hasActiveChild={containsActiveView(node, activeView)}
      >
        <NavigationTree
          nodes={node.children}
          activeView={activeView}
          collapsed={false}
          onSelectView={onSelectView}
          nested
        />
      </NavigationGroup>
    );
  }

  const select = () => {
    if (node.kind === "view") onSelectView(node.view);
    else window.open(node.href, "_blank", "noopener,noreferrer");
  };

  const button = (
    <NavigationButton
      nested={nested}
      collapsed={collapsed && !nested}
      active={containsActiveView(node, activeView)}
      aria-label={node.label}
      onClick={select}
    >
      {node.icon}
      {(!collapsed || nested) && <span className="min-w-0 break-words">{node.label}</span>}
    </NavigationButton>
  );

  if (nested) return button;
  return (
    <Tooltip open={collapsed ? undefined : false}>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="right">{node.label}</TooltipContent>
    </Tooltip>
  );
}
