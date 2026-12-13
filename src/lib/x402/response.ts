export interface SettlementReceipt {
  success: boolean;
  transaction: string | null;
  network: string | null;
  payer: string | null;
  raw: Record<string, unknown>;
}

export interface NormalizedInferenceResponse {
  text: string;
  model: string | null;
  provider: string | null;
  requestId: string | null;
  promptTokens: number | null;
  completionTokens: number | null;
  raw: unknown;
}

function decodeBase64Json(value: string): unknown {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  const bytes = Uint8Array.from(atob(padded), char => char.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

function record(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function stringValue(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

function numberValue(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export function readSettlementReceipt(headers: Headers): SettlementReceipt | null {
  const encoded =
    headers.get("payment-response") ??
    headers.get("x-payment-response") ??
    headers.get("x402-payment-response");
  if (!encoded) return null;
  try {
    const raw = record(decodeBase64Json(encoded));
    if (!raw) return null;
    return {
      success: raw.success === true,
      transaction: stringValue(raw.transaction),
      network: stringValue(raw.network),
      payer: stringValue(raw.payer),
      raw,
    };
  } catch {
    return null;
  }
}

export function normalizeInferenceResponse(value: unknown): NormalizedInferenceResponse {
  const raw = record(value);
  if (!raw) {
    return {
      text: typeof value === "string" ? value : JSON.stringify(value, null, 2),
      model: null,
      provider: null,
      requestId: null,
      promptTokens: null,
      completionTokens: null,
      raw: value,
    };
  }
  const nestedData = record(raw.data);
  const nestedResult = record(raw.result);
  const usage = record(raw.usage);
  const firstChoice = Array.isArray(raw.choices) ? record(raw.choices[0]) : null;
  const choiceMessage = record(firstChoice?.message);
  const text =
    stringValue(choiceMessage?.content) ??
    stringValue(firstChoice?.text) ??
    stringValue(raw.content) ??
    stringValue(raw.text) ??
    stringValue(raw.message) ??
    stringValue(nestedData?.content) ??
    stringValue(nestedData?.text) ??
    stringValue(nestedResult?.content) ??
    stringValue(nestedResult?.text) ??
    JSON.stringify(value, null, 2);

  return {
    text,
    model: stringValue(raw.model) ?? stringValue(raw.servedBy),
    provider: stringValue(raw.provider),
    requestId: stringValue(raw.id) ?? stringValue(raw.requestId),
    promptTokens:
      numberValue(usage?.promptTokens) ??
      numberValue(usage?.prompt_tokens) ??
      numberValue(usage?.input_tokens),
    completionTokens:
      numberValue(usage?.completionTokens) ??
      numberValue(usage?.completion_tokens) ??
      numberValue(usage?.output_tokens),
    raw: value,
  };
}
