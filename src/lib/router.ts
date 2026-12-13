import type {
  ModelScores,
  RouteRequest,
  RouteResult,
  RoutingMode,
  Task,
  InferenceResource,
} from "@/lib/domain/types";

const TASK_PATTERNS: Array<[Task, RegExp]> = [
  ["coding", /\b(code|debug|typescript|python|solidity|contract|function|api|sql)\b/i],
  ["reasoning", /\b(reason|prove|logic|math|derive|analy[sz]e)\b/i],
  ["research", /\b(research|sources|company|market|report|investigate)\b/i],
  ["vision", /\b(image|photo|screenshot|vision|diagram)\b/i],
];

export function inferTask(prompt: string): Task {
  return TASK_PATTERNS.find(([, pattern]) => pattern.test(prompt))?.[0] ?? "chat";
}

function taskScore(model: InferenceResource, task: Task): number | null {
  const entry = model.scores[task as keyof ModelScores];
  return entry?.score ?? null;
}

export function filterCandidates(models: InferenceResource[], request: RouteRequest) {
  const inferredTask = request.task === "auto" ? inferTask(request.prompt) : request.task;
  const excluded: Array<{ id: string; reason: string }> = [];
  const candidates = models.filter(model => {
    if (model.uptimeState !== "available") {
      excluded.push({ id: model.id, reason: `status is ${model.uptimeState}` });
      return false;
    }
    if (!model.directlyCallable) {
      excluded.push({ id: model.id, reason: "not directly callable" });
      return false;
    }
    if (
      request.budgetUsdg !== null &&
      (model.fixedCallPriceUsdg === null || model.fixedCallPriceUsdg > request.budgetUsdg)
    ) {
      excluded.push({ id: model.id, reason: "outside budget or price unknown" });
      return false;
    }
    if (
      request.requiredContext !== null &&
      (model.contextWindow === null || model.contextWindow < request.requiredContext)
    ) {
      excluded.push({ id: model.id, reason: "context requirement is not verified" });
      return false;
    }
    if (!request.requiredCapabilities.every(capability => model.capabilities.includes(capability))) {
      excluded.push({ id: model.id, reason: "required capability is missing" });
      return false;
    }
    if (inferredTask === "vision" && !model.capabilities.includes("vision")) {
      excluded.push({ id: model.id, reason: "vision capability is not verified" });
      return false;
    }
    return true;
  });
  return { candidates, excluded, inferredTask };
}

function sortCandidates(candidates: InferenceResource[], mode: RoutingMode, task: Task): InferenceResource[] {
  const copy = [...candidates];
  if ((mode === "cheapest" || mode === "auto") && copy.every(model => model.fixedCallPriceUsdg === null)) {
    return copy.sort((a,b) => (a.inputPricePerMillion ?? Infinity) - (b.inputPricePerMillion ?? Infinity) || a.displayName.localeCompare(b.displayName));
  }
  if (mode === "cheapest" || mode === "auto") {
    return copy.sort(
      (a, b) =>
        (a.fixedCallPriceUsdg ?? Number.POSITIVE_INFINITY) -
          (b.fixedCallPriceUsdg ?? Number.POSITIVE_INFINITY) ||
        a.displayName.localeCompare(b.displayName),
    );
  }
  if (mode === "fastest") {
    return copy
      .filter(model => model.observedLatencyMs !== null)
      .sort((a, b) => (a.observedLatencyMs ?? 0) - (b.observedLatencyMs ?? 0));
  }
  if (mode === "best") {
    return copy
      .filter(model => taskScore(model, task) !== null)
      .sort((a, b) => (taskScore(b, task) ?? 0) - (taskScore(a, task) ?? 0));
  }
  return copy
    .filter(model => calculateCompositeScore(model, task) !== null)
    .sort(
      (a, b) =>
        (calculateCompositeScore(b, task) ?? 0) - (calculateCompositeScore(a, task) ?? 0),
    );
}

export function calculateCompositeScore(model: InferenceResource, task: Task): number | null {
  const quality = taskScore(model, task);
  const price = model.fixedCallPriceUsdg;
  const latency = model.observedLatencyMs;
  const reliability = model.uptimeState === "available" ? 100 : null;
  if (quality === null || price === null || latency === null || reliability === null) return null;
  const priceEfficiency = Math.max(0, 100 - Math.min(price / 0.1, 1) * 100);
  const latencyScore = Math.max(0, 100 - Math.min(latency / 10_000, 1) * 100);
  return Number(
    (quality * 0.55 + priceEfficiency * 0.2 + latencyScore * 0.15 + reliability * 0.1).toFixed(2),
  );
}

export function routeModels(models: InferenceResource[], request: RouteRequest): RouteResult {
  const { candidates, excluded, inferredTask } = filterCandidates(models, request);
  const requestedMode = request.mode === "auto" ? "auto" : request.mode;
  let ranked = sortCandidates(candidates, requestedMode, inferredTask);
  let reason = "No compatible live route found.";

  if (ranked.length === 0 && ["best", "fastest", "balanced"].includes(requestedMode)) {
    ranked = sortCandidates(candidates, "cheapest", inferredTask);
    if (ranked.length > 0) {
      reason = `${requestedMode} ranking needs verified ${
        requestedMode === "fastest" ? "latency" : "benchmark and latency"
      } data. Showing the lowest verified catalog price instead.`;
    }
  } else if (ranked.length > 0) {
    reason =
      requestedMode === "cheapest" || requestedMode === "auto"
        ? (ranked[0].fixedCallPriceUsdg === null ? "Lowest listed input-token rate among compatible catalog models; output charges vary by usage." : "Lowest known fixed-call price among compatible available resources.")
        : `Highest verified ${requestedMode} rank among compatible resources.`;
  }

  return {
    selected: ranked[0] ?? null,
    alternatives: ranked.slice(1, 4),
    inferredTask,
    reason,
    excluded,
  };
}

