import path from "node:path";
import { round, safeDivide } from "./metric-primitives.mjs";

export function summarize(metricsList) {
  const totalFiles = metricsList.length;
  const totalLoc = metricsList.reduce((acc, item) => acc + item.loc, 0);

  const averageRisk = totalFiles
    ? round(metricsList.reduce((acc, item) => acc + item.riskScore, 0) / totalFiles, 1)
    : 0;

  const byLevel = metricsList.reduce(
    (acc, item) => {
      acc[item.riskLevel] = (acc[item.riskLevel] ?? 0) + 1;
      return acc;
    },
    { BAJO: 0, MEDIO: 0, ALTO: 0, CRITICO: 0 }
  );

  const byRole = metricsList.reduce((acc, item) => {
    acc[item.role] = (acc[item.role] ?? 0) + 1;
    return acc;
  }, {});

  const byAction = {};
  for (const item of metricsList) {
    for (const action of item.refactorPlan.actions) {
      byAction[action.kind] = (byAction[action.kind] ?? 0) + 1;
    }
  }

  const componentFiles = metricsList.filter((item) => item.role === "REACT_COMPONENT");
  const averageComponentCompositionHealth = componentFiles.length
    ? round(
        componentFiles.reduce((acc, item) => acc + (item.architecture.compositionHealth ?? 0), 0) /
          componentFiles.length,
        1
      )
    : null;

  return {
    totalFiles,
    totalLoc,
    averageRisk,
    averageComponentCompositionHealth,
    byLevel,
    byRole,
    byAction,
  };
}

export function buildFolderBacklog(metrics) {
  const byFolder = new Map();

  for (const item of metrics) {
    const folder = path.posix.dirname(item.filePath);
    const current = byFolder.get(folder) ?? {
      folder,
      files: [],
      riskTotal: 0,
      highRiskCount: 0,
      criticalCount: 0,
      actionCounter: new Map(),
    };

    current.files.push(item);
    current.riskTotal += item.riskScore;
    if (item.riskLevel === "ALTO") current.highRiskCount += 1;
    if (item.riskLevel === "CRITICO") current.criticalCount += 1;

    for (const action of item.refactorPlan.actions) {
      current.actionCounter.set(action.kind, (current.actionCounter.get(action.kind) ?? 0) + 1);
    }

    byFolder.set(folder, current);
  }

  const backlog = Array.from(byFolder.values()).map((entry) => {
    const avgRisk = safeDivide(entry.riskTotal, entry.files.length);
    const filesSorted = entry.files
      .slice()
      .sort((a, b) => b.riskScore - a.riskScore || b.loc - a.loc)
      .slice(0, 8);

    const topActions = Array.from(entry.actionCounter.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([kind, count]) => ({ kind, count }));

    return {
      folder: entry.folder,
      totalFiles: entry.files.length,
      avgRisk: round(avgRisk, 1),
      highRiskCount: entry.highRiskCount,
      criticalCount: entry.criticalCount,
      topActions,
      files: filesSorted,
    };
  });

  backlog.sort((a, b) => {
    if (b.criticalCount !== a.criticalCount) return b.criticalCount - a.criticalCount;
    if (b.highRiskCount !== a.highRiskCount) return b.highRiskCount - a.highRiskCount;
    if (b.avgRisk !== a.avgRisk) return b.avgRisk - a.avgRisk;
    return b.totalFiles - a.totalFiles;
  });

  return backlog;
}
