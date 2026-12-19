import { detectRole } from "./detect-role.mjs";
import {
  analyzeHook,
  analyzeService,
  analyzeUtility,
  analyzeTypeModule,
  analyzeGenericModule,
} from "./module-profiles.mjs";
import { analyzeReactComponent } from "./react-component-profile.mjs";
import { createRefactorPlan } from "./recommendations.mjs";
import { calculateRiskScore } from "./risk-score.mjs";
import { computeSharedMetrics } from "./shared-metrics.mjs";

export function computeMetrics(filePath, text) {
  const shared = computeSharedMetrics(filePath, text);
  const role = detectRole(filePath, text);

  let architecture;
  switch (role) {
    case "REACT_COMPONENT":
      architecture = analyzeReactComponent(filePath, text, shared);
      break;
    case "HOOK":
      architecture = analyzeHook(text, shared);
      break;
    case "SERVICE":
      architecture = analyzeService(text, shared);
      break;
    case "UTILITY":
      architecture = analyzeUtility(text, shared);
      break;
    case "TYPE":
      architecture = analyzeTypeModule(text, shared);
      break;
    default:
      architecture = analyzeGenericModule(role, text, shared);
      break;
  }

  const risk = calculateRiskScore(shared, architecture);
  const refactorPlan = createRefactorPlan(filePath, role, shared, architecture, risk);

  return {
    filePath,
    role,
    loc: shared.loc,
    functionCount: shared.functionCount,
    exportCount: shared.exportCount,
    complexityEstimate: shared.complexityEstimate,
    maxDepth: shared.maxDepth,
    duplicationRatio: shared.duplicationRatio,
    todoCount: shared.todoCount,
    anyCount: shared.anyCount,
    consoleCount: shared.consoleCount,
    internalImports: shared.internalImports,
    externalImports: shared.externalImports,
    importCount: shared.importCount,
    maxLineLength: shared.maxLineLength,
    commentRatio: shared.commentRatio,
    riskScore: risk.score,
    riskLevel: risk.level,
    reasons: risk.reasons,
    suggestions: risk.suggestions,
    topFunctions: shared.topFunctions,
    architecture,
    refactorPlan,
  };
}
