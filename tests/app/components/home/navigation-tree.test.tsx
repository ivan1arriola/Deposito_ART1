import { describe, expect, it } from "vitest";
import {
  highlightedNavigation,
  navigationTree,
} from "@/app/components/home/navigation/navigation.config";
import {
  containsActiveView,
  visibleNavigation,
} from "@/app/components/home/navigation/navigation.tree";
import type { NavigationNode } from "@/app/components/home/navigation/navigation.types";

function flatten(nodes: readonly NavigationNode[]): NavigationNode[] {
  return nodes.flatMap((node) =>
    node.kind === "group" ? [node, ...flatten(node.children)] : [node]
  );
}

describe("Composite de navegación", () => {
  it("conserva el orden de los grupos principales", () => {
    expect(navigationTree.map((node) => node.id)).toEqual([
      "dashboard",
      "catalogo_sie",
      "personal",
      "oficiales",
      "stock",
      "etiquetado",
      "tallas",
      "prestamos",
      "articulos",
      "configuracion",
    ]);
  });

  it.each([
    { canWrite: false, isAdmin: false },
    { canWrite: true, isAdmin: false },
    { canWrite: false, isAdmin: true },
    { canWrite: true, isAdmin: true },
  ])("preserva permisos con %j", (permissions) => {
    const nodes = flatten(
      visibleNavigation([...navigationTree, highlightedNavigation], permissions)
    );
    const ids = nodes.map((node) => node.id);
    expect(ids.includes("alta-personal")).toBe(permissions.canWrite);
    expect(ids.includes("prestamos_registrar")).toBe(permissions.canWrite);
    expect(ids.includes("usuarios")).toBe(permissions.isAdmin);
    expect(ids.includes("articulo_nuevo")).toBe(permissions.isAdmin);
    expect(ids).toContain("movimientos_recintos");
    expect(ids).not.toContain("manuales");
    expect(ids).not.toContain("manual");
    expect(ids).not.toContain("presentacion");
    expect(ids).toContain("stock_total");
  });

  it("reconoce una vista activa dentro de grupos anidados", () => {
    const group: NavigationNode = {
      kind: "group",
      id: "prueba",
      label: "Prueba",
      icon: highlightedNavigation.icon,
      children: [highlightedNavigation],
    };
    expect(containsActiveView(group, "personal_nuevo")).toBe(true);
    expect(containsActiveView(group, "dashboard")).toBe(false);
    expect(visibleNavigation([group], { canWrite: false, isAdmin: false })).toEqual([]);
    expect(group.children).toHaveLength(1);
  });
});
