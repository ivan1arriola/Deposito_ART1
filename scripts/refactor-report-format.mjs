function formatRoleSpecific(item) {
  if (item.role === "REACT_COMPONENT") {
    return [
      `props=${item.architecture.maxProps}`,
      `bool=${item.architecture.maxBooleanProps}`,
      `hooks=${item.architecture.hookCalls}`,
      `jsx=${item.architecture.jsxLines}`,
      `comp=${item.architecture.compositionHealth}`,
    ].join(" | ");
  }

  if (item.role === "HOOK") {
    return [
      `hooks=${item.architecture.hookCalls}`,
      `effects=${item.architecture.effectHooks}`,
      `return=${item.architecture.returnedFieldCount}`,
      `mod=${item.architecture.modularityHealth}`,
    ].join(" | ");
  }

  return [`mod=${item.architecture.modularityHealth ?? "--"}`, `imports=${item.importCount}`].join(
    " | "
  );
}

function formatActions(item) {
  if (!item.refactorPlan.actions.length) {
    return "sin acciones";
  }

  return item.refactorPlan.actions
    .slice(0, 3)
    .map((action) => `${action.priority}:${action.kind}`)
    .join(", ");
}

function formatTable(summary, hotspots, top) {
  const lines = [];

  lines.push("=== Architecture Refactor Report v2 ===");
  lines.push(`Archivos analizados: ${summary.totalFiles}`);
  lines.push(`LOC total: ${summary.totalLoc}`);
  lines.push(`Riesgo promedio: ${summary.averageRisk}/100`);

  if (summary.averageComponentCompositionHealth !== null) {
    lines.push(
      `Salud promedio de composicion en componentes: ${summary.averageComponentCompositionHealth}/100`
    );
  }

  lines.push(
    `Distribucion: BAJO=${summary.byLevel.BAJO}, MEDIO=${summary.byLevel.MEDIO}, ALTO=${summary.byLevel.ALTO}, CRITICO=${summary.byLevel.CRITICO}`
  );
  lines.push(
    `Roles: ${Object.entries(summary.byRole)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([role, count]) => `${role}=${count}`)
      .join(", ")}`
  );
  lines.push(
    `Acciones sugeridas: ${Object.entries(summary.byAction)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([action, count]) => `${action}=${count}`)
      .join(", ")}`
  );

  lines.push("");
  lines.push(`Top ${Math.min(top, hotspots.length)} hotspots:`);
  lines.push("score | nivel    | rol             | loc  | compl | depth | archivo");
  lines.push("------|----------|-----------------|------|-------|-------|--------");

  for (const item of hotspots.slice(0, top)) {
    const row = [
      String(item.riskScore).padStart(5),
      item.riskLevel.padEnd(8),
      item.role.padEnd(15),
      String(item.loc).padStart(4),
      String(item.complexityEstimate).padStart(5),
      String(item.maxDepth).padStart(5),
      item.filePath,
    ];

    lines.push(`${row[0]} | ${row[1]} | ${row[2]} | ${row[3]} | ${row[4]} | ${row[5]} | ${row[6]}`);
    lines.push(`      ${formatRoleSpecific(item)}`);
    lines.push(`      plan=${formatActions(item)}`);
  }

  lines.push("");
  lines.push("Primer paso por hotspot:");
  for (const item of hotspots.slice(0, Math.min(top, 10))) {
    lines.push(`- ${item.filePath}: ${item.refactorPlan.firstStep}`);
  }

  lines.push("");
  lines.push("Arquitectura destino sugerida:");
  for (const item of hotspots.slice(0, Math.min(top, 10))) {
    lines.push(`- ${item.filePath}: ${item.refactorPlan.targetStructure.style}`);
    for (const targetPath of item.refactorPlan.targetStructure.suggestedPaths.slice(0, 5)) {
      lines.push(`    · ${targetPath}`);
    }
  }

  return `${lines.join("\n")}\n`;
}

export function formatReport(report) {
  if (report.options.format === "json") {
    return `${JSON.stringify(report, null, 2)}\n`;
  }
  return formatTable(report.summary, report.hotspots, report.options.top);
}

export function formatMarkdownBacklog(report, backlog) {
  const lines = [];

  lines.push("# Backlog de Refactor Priorizado por Carpeta");
  lines.push("");
  lines.push(`Generado: ${report.generatedAt}`);
  lines.push(`Archivos analizados: ${report.summary.totalFiles}`);
  lines.push(`Riesgo promedio global: ${report.summary.averageRisk}/100`);
  lines.push("");

  lines.push("## Prioridades por carpeta");
  lines.push("");
  lines.push("| Carpeta | Archivos | Riesgo promedio | Criticos | Altos |");
  lines.push("|---|---:|---:|---:|---:|");
  for (const folder of backlog) {
    lines.push(
      `| ${folder.folder} | ${folder.totalFiles} | ${folder.avgRisk} | ${folder.criticalCount} | ${folder.highRiskCount} |`
    );
  }

  lines.push("");
  lines.push("## Plan por carpeta");
  lines.push("");

  for (const folder of backlog) {
    lines.push(`### ${folder.folder}`);
    lines.push("");
    lines.push(`- Riesgo promedio: ${folder.avgRisk}/100`);
    lines.push(`- Archivos en carpeta: ${folder.totalFiles}`);
    lines.push(`- Criticos: ${folder.criticalCount} | Altos: ${folder.highRiskCount}`);

    if (folder.topActions.length > 0) {
      lines.push(
        `- Acciones mas frecuentes: ${folder.topActions.map((a) => `${a.kind} (${a.count})`).join(", ")}`
      );
    } else {
      lines.push("- Acciones mas frecuentes: sin acciones sugeridas");
    }

    lines.push("");
    lines.push("#### Primeros archivos a atacar");
    lines.push("");
    for (const file of folder.files.slice(0, 5)) {
      lines.push(`- ${file.filePath} (score=${file.riskScore}, ${file.riskLevel})`);
      lines.push(`  - Primer paso: ${file.refactorPlan.firstStep}`);
      lines.push(`  - Acciones: ${formatActions(file)}`);
    }

    lines.push("");
  }

  return `${lines.join("\n")}\n`;
}
