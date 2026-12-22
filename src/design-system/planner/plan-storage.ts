import { z } from "zod";

export const PLAN_STORAGE_VERSION = "1.0.0" as const;
export const PLAN_STORAGE_KEY = "poe2wiki.planner.routes.v1" as const;
export const MAX_ROUTE_PLANS = 16;

export const ROUTE_COLOR_SLOTS = ["route-a", "route-b", "route-c", "route-d"] as const;
export type RouteColorSlot = (typeof ROUTE_COLOR_SLOTS)[number];

export const ROUTE_COLOR_TOKENS: Readonly<Record<RouteColorSlot, string>> = {
  "route-a": "var(--ds-route-a)",
  "route-b": "var(--ds-route-b)",
  "route-c": "var(--ds-route-c)",
  "route-d": "var(--ds-route-d)",
};

export const ROUTE_COLOR_LABELS: Readonly<Record<RouteColorSlot, string>> = {
  "route-a": "青色星轨 A",
  "route-b": "秘法紫 B",
  "route-c": "琥珀金 C",
  "route-d": "翡翠绿 D",
};

export const RouteColorSlotSchema = z.enum(ROUTE_COLOR_SLOTS);

export const RoutePlanRecordSchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(1).max(60),
  colorSlot: RouteColorSlotSchema,
  visible: z.boolean(),
  ascendancyId: z.string().trim().min(1).nullable().default(null),
  startNodeId: z.string().trim().min(1),
  targetNodeIds: z.array(z.string().trim().min(1)).max(50),
  pointBudget: z.number().int().min(0).max(200).nullable().default(null),
  benefitWeights: z.record(z.string(), z.number().refine(Number.isFinite)).default({}),
  notes: z.string().max(240).optional(),
  createdAt: z.string().trim().min(1),
  updatedAt: z.string().trim().min(1),
});

export const RoutePlanCollectionSchema = z.object({
  version: z.literal(PLAN_STORAGE_VERSION),
  activePlanId: z.string().trim().min(1).nullable(),
  plans: z.array(RoutePlanRecordSchema).max(MAX_ROUTE_PLANS),
});

export type RoutePlanRecord = z.infer<typeof RoutePlanRecordSchema>;
export type RoutePlanCollection = z.infer<typeof RoutePlanCollectionSchema>;

export interface CreateRoutePlanInput {
  id?: string;
  name: string;
  colorSlot?: RouteColorSlot;
  visible?: boolean;
  ascendancyId?: string | null;
  startNodeId: string;
  targetNodeIds?: string[];
  pointBudget?: number | null;
  benefitWeights?: Record<string, number>;
  notes?: string;
  now?: string;
}

export type UpdateRoutePlanPatch = Partial<
  Omit<RoutePlanRecord, "id" | "createdAt" | "updatedAt">
> & {
  now?: string;
};

export type PlanJsonImportResult =
  { ok: true; data: RoutePlanCollection } | { ok: false; error: string; issues?: string[] };

/** Resolve CSS custom property token for a route color slot (--ds-route-a..d). */
export function getRouteColorToken(slot: RouteColorSlot): string {
  return ROUTE_COLOR_TOKENS[slot];
}

/** Pick the least-used route color slot (--ds-route-a..d) for a new or duplicated plan. */
export function assignNextRouteColorSlot(plans: readonly RoutePlanRecord[]): RouteColorSlot {
  const counts = new Map<RouteColorSlot, number>(ROUTE_COLOR_SLOTS.map((slot) => [slot, 0]));
  for (const plan of plans) {
    counts.set(plan.colorSlot, (counts.get(plan.colorSlot) ?? 0) + 1);
  }
  let bestSlot: RouteColorSlot = ROUTE_COLOR_SLOTS[0];
  let bestCount = Number.POSITIVE_INFINITY;
  for (const slot of ROUTE_COLOR_SLOTS) {
    const count = counts.get(slot) ?? 0;
    if (count < bestCount) {
      bestCount = count;
      bestSlot = slot;
    }
  }
  return bestSlot;
}

function generatePlanId(existing: readonly RoutePlanRecord[], prefix = "plan"): string {
  const used = new Set(existing.map((item) => item.id));
  const rawUuid =
    typeof globalThis.crypto !== "undefined" && typeof globalThis.crypto.randomUUID === "function"
      ? globalThis.crypto.randomUUID().slice(0, 8)
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  let candidate = `${prefix}-${rawUuid}`;
  let suffix = 1;
  while (used.has(candidate)) {
    candidate = `${prefix}-${rawUuid}-${suffix}`;
    suffix += 1;
  }
  return candidate;
}

/** Create and append/prepend a validated RoutePlanRecord with automatic --ds-route-a..d color assignment. */
export function createRoutePlan(
  plans: readonly RoutePlanRecord[],
  input: CreateRoutePlanInput
): RoutePlanRecord[] {
  const now = input.now ?? new Date().toISOString();
  const record = RoutePlanRecordSchema.parse({
    id: input.id?.trim() || generatePlanId(plans),
    name: input.name.trim().slice(0, 60),
    colorSlot: input.colorSlot ?? assignNextRouteColorSlot(plans),
    visible: input.visible ?? true,
    ascendancyId: input.ascendancyId ?? null,
    startNodeId: input.startNodeId.trim(),
    targetNodeIds: input.targetNodeIds ?? [],
    pointBudget: input.pointBudget ?? null,
    benefitWeights: input.benefitWeights ?? {},
    notes: input.notes,
    createdAt: now,
    updatedAt: now,
  });

  const remaining = plans.filter((item) => item.id !== record.id);
  return [record, ...remaining].slice(0, MAX_ROUTE_PLANS);
}

/** Update fields of an existing RoutePlanRecord and refresh updatedAt. */
export function editRoutePlan(
  plans: readonly RoutePlanRecord[],
  id: string,
  patch: UpdateRoutePlanPatch
): RoutePlanRecord[] {
  const { now, ...restPatch } = patch;
  const timestamp = now ?? new Date().toISOString();

  return plans.map((item) => {
    if (item.id !== id) return item;
    return RoutePlanRecordSchema.parse({
      ...item,
      ...restPatch,
      id: item.id,
      createdAt: item.createdAt,
      updatedAt: timestamp,
    });
  });
}

/** Rename an existing RoutePlanRecord while enforcing non-empty trimmed 60-char limit. */
export function renameRoutePlan(
  plans: readonly RoutePlanRecord[],
  id: string,
  nextName: string,
  now?: string
): RoutePlanRecord[] {
  const trimmed = nextName.trim().slice(0, 60);
  if (!trimmed) {
    return [...plans];
  }
  return editRoutePlan(plans, id, { name: trimmed, now });
}

/** Toggle or explicitly set visibility for a RoutePlanRecord on the shared canvas. */
export function toggleRoutePlanVisibility(
  plans: readonly RoutePlanRecord[],
  id: string,
  visible?: boolean,
  now?: string
): RoutePlanRecord[] {
  return plans.map((item) => {
    if (item.id !== id) return item;
    return {
      ...item,
      visible: visible !== undefined ? visible : !item.visible,
      updatedAt: now ?? new Date().toISOString(),
    };
  });
}

/** Delete a RoutePlanRecord by ID. */
export function deleteRoutePlan(plans: readonly RoutePlanRecord[], id: string): RoutePlanRecord[] {
  return plans.filter((item) => item.id !== id);
}

/** Duplicate an existing RoutePlanRecord with a new ID and the next available --ds-route-a..d color slot. */
export function duplicateRoutePlan(
  plans: readonly RoutePlanRecord[],
  id: string,
  options?: { copySuffix?: string; newId?: string; now?: string }
): RoutePlanRecord[] {
  const source = plans.find((item) => item.id === id);
  if (!source) {
    return [...plans];
  }

  const copySuffix = options?.copySuffix ?? " (副本)";
  const maxBaseLen = Math.max(1, 60 - copySuffix.length);
  const nextName = `${source.name.slice(0, maxBaseLen)}${copySuffix}`;
  const now = options?.now ?? new Date().toISOString();

  const cloned = RoutePlanRecordSchema.parse({
    ...source,
    id: options?.newId?.trim() || generatePlanId(plans, "plan"),
    name: nextName,
    colorSlot: assignNextRouteColorSlot(plans),
    visible: true,
    createdAt: now,
    updatedAt: now,
  });

  const idx = plans.findIndex((item) => item.id === id);
  const next = [...plans];
  next.splice(idx + 1, 0, cloned);
  return next.slice(0, MAX_ROUTE_PLANS);
}

/** Export plans and active selection into a versioned JSON string (PLAN-011). */
export function exportRoutePlansToJson(
  plans: readonly RoutePlanRecord[],
  activePlanId: string | null = null
): string {
  const validatedPlans = plans
    .slice(0, MAX_ROUTE_PLANS)
    .map((plan) => RoutePlanRecordSchema.parse(plan));
  const resolvedActiveId =
    activePlanId && validatedPlans.some((p) => p.id === activePlanId)
      ? activePlanId
      : (validatedPlans[0]?.id ?? null);

  const payload: RoutePlanCollection = {
    version: PLAN_STORAGE_VERSION,
    activePlanId: resolvedActiveId,
    plans: validatedPlans,
  };

  return JSON.stringify(payload, null, 2);
}

/** Strictly parse and validate imported JSON text, rejecting malformed JSON or invalid schema payloads (PLAN-011). */
export function importRoutePlansFromJson(raw: string): PlanJsonImportResult {
  if (typeof raw !== "string" || !raw.trim()) {
    return {
      ok: false,
      error: "导入失败：JSON 内容为空。",
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    const message = err instanceof Error ? err.message : "未知 JSON 语法错误";
    return {
      ok: false,
      error: `导入失败：JSON 格式无效（${message}）。`,
    };
  }

  const result = RoutePlanCollectionSchema.safeParse(parsed);
  if (!result.success) {
    const issues = result.error.issues.map((issue) => {
      const path = issue.path.length > 0 ? issue.path.join(".") : "(root)";
      return `${path}: ${issue.message}`;
    });
    return {
      ok: false,
      error: "导入失败：方案数据结构不符合规范。",
      issues,
    };
  }

  const plans = result.data.plans;
  const activePlanId =
    result.data.activePlanId && plans.some((p) => p.id === result.data.activePlanId)
      ? result.data.activePlanId
      : (plans[0]?.id ?? null);

  return {
    ok: true,
    data: {
      version: PLAN_STORAGE_VERSION,
      activePlanId,
      plans,
    },
  };
}

function getSafeStorage(
  storage?: Pick<Storage, "getItem" | "setItem"> | null
): Pick<Storage, "getItem" | "setItem"> | null {
  if (storage !== undefined) {
    return storage;
  }
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function createEmptyPlanCollection(): RoutePlanCollection {
  return {
    version: PLAN_STORAGE_VERSION,
    activePlanId: null,
    plans: [],
  };
}

/** Load route plan collection from localStorage with safe SSR and corrupt-JSON fallback (PLAN-012). */
export function loadRoutePlansFromStorage(
  storage?: Pick<Storage, "getItem" | "setItem"> | null,
  key = PLAN_STORAGE_KEY
): RoutePlanCollection {
  const target = getSafeStorage(storage);
  if (!target) {
    return createEmptyPlanCollection();
  }

  try {
    const raw = target.getItem(key);
    if (!raw || !raw.trim()) {
      return createEmptyPlanCollection();
    }
    const imported = importRoutePlansFromJson(raw);
    return imported.ok ? imported.data : createEmptyPlanCollection();
  } catch {
    return createEmptyPlanCollection();
  }
}

/** Persist validated route plan collection to localStorage (PLAN-012). */
export function saveRoutePlansToStorage(
  collection: RoutePlanCollection,
  storage?: Pick<Storage, "getItem" | "setItem"> | null,
  key = PLAN_STORAGE_KEY
): boolean {
  const target = getSafeStorage(storage);
  if (!target) {
    return false;
  }

  const parsed = RoutePlanCollectionSchema.safeParse(collection);
  if (!parsed.success) {
    return false;
  }

  try {
    target.setItem(key, JSON.stringify(parsed.data));
    return true;
  } catch {
    return false;
  }
}
