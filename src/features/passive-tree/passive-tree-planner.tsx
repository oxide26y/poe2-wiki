"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  AlertTriangle,
  BookmarkPlus,
  CheckCircle2,
  Download,
  GitFork,
  Image as ImageIcon,
  Pencil,
  RotateCcw,
  Scale,
  Search,
  Share2,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  SAVED_BUILDS_STORAGE_KEY,
  buildGraphIndex,
  collectAttributeCatalog,
  comparePassiveRoutes,
  computeHighlightedNodeIds,
  createPassiveTreeExportBundle,
  deleteSavedBuild,
  encodeShareQueryParams,
  localizeAttributeLabel,
  parseSavedBuildLibrary,
  planPassiveRoute,
  renameSavedBuild,
  searchPassiveNodes,
  serializeSavedBuildLibrary,
  upsertSavedBuild,
  type AscendancyCatalog,
  type CanvasHighlightMode,
  type PassiveNode,
  type PassiveTreeGraph,
  type PassiveTreeShareParams,
  type RoutePlanResult,
  type SavedPassiveBuild,
} from "@/domain/passive-tree";
import { expandBilingualQuery } from "@/domain/search/synonyms";
import {
  evaluateBuildSkillLinks,
  type SkillCatalog,
  type SkillGemEntry,
  type SkillLinkGroup,
} from "@/domain/skills";
import {
  createAscendancyDataset,
  createBuiltinSampleDataset,
  createOfficialPassiveTreeDataset,
  createSyntheticDataset,
  parseAndImportPassiveTreeJson,
  type PassiveTreeDataset,
  type PassiveTreeImportError,
} from "@/services/passive-tree-adapter";
import { PassiveTreeCanvas, type FocusRequest } from "./passive-tree-canvas";
import { exportBuildCardPng } from "./build-card-exporter";
import { SkillLinkerPanel } from "./skill-linker-panel";

export interface PassiveTreePlannerProps {
  initialSampleGraph: PassiveTreeGraph;
  initialMode?: "official" | "sample";
  initialFocusNodeId?: string;
  initialShareParams?: PassiveTreeShareParams;
}

function resolveRestoredPlanState(
  graph: PassiveTreeGraph,
  defaultBudget: number,
  params?: PassiveTreeShareParams
): {
  startNodeId: string;
  targetNodeIds: string[];
  budget: number;
  inspectedNodeId: string | null;
  focusNodeId: string | null;
} {
  const validNodeIds = new Set(graph.nodes.map((n) => n.id));
  const fallbackStart = graph.classStarts[0]?.startNodeId ?? graph.nodes[0]?.id ?? "";
  const validStarts = new Set(graph.classStarts.map((cs) => cs.startNodeId));
  const startNodeId = params?.start && validStarts.has(params.start) ? params.start : fallbackStart;
  const targetNodeIds = (params?.targets ?? []).filter(
    (id) => id !== startNodeId && validNodeIds.has(id)
  );
  const budget = params?.budget ?? defaultBudget;
  const focusNodeId = params?.node && validNodeIds.has(params.node) ? params.node : null;
  return {
    startNodeId,
    targetNodeIds,
    budget,
    inspectedNodeId: focusNodeId ?? (startNodeId || null),
    focusNodeId,
  };
}

const SAVED_BUILDS_EVENT = "poe2-wiki-builds-updated";
const HIGHLIGHT_QUICK_CHIPS = ["护盾", "暴击", "感电", "眩晕"];

function subscribeSavedBuilds(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(SAVED_BUILDS_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(SAVED_BUILDS_EVENT, callback);
  };
}

function getSavedBuildsSnapshot(): string {
  try {
    return window.localStorage.getItem(SAVED_BUILDS_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

function writeSavedBuildsToStorage(nextBuilds: readonly SavedPassiveBuild[]): void {
  try {
    window.localStorage.setItem(SAVED_BUILDS_STORAGE_KEY, serializeSavedBuildLibrary(nextBuilds));
    window.dispatchEvent(new Event(SAVED_BUILDS_EVENT));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function canonicalEdgeKey(a: string, b: string): string {
  return a < b ? `${a}<->${b}` : `${b}<->${a}`;
}

/** Interactive S1/S2 Passive Tree Planner (PoE2 1.0.0 main tree + 26 ascendancies + bilingual search + URL share). */
export function PassiveTreePlanner({
  initialSampleGraph,
  initialMode = "official",
  initialFocusNodeId,
  initialShareParams,
}: PassiveTreePlannerProps) {
  const initialDataset = useMemo(
    () => createBuiltinSampleDataset(initialSampleGraph),
    [initialSampleGraph]
  );

  const resolvedSampleInitial = useMemo(
    () =>
      initialMode === "sample"
        ? resolveRestoredPlanState(initialDataset.graph, 8, {
            ...initialShareParams,
            node: initialShareParams?.node ?? initialFocusNodeId,
          })
        : null,
    [initialDataset.graph, initialFocusNodeId, initialMode, initialShareParams]
  );

  const officialDatasetRef = useRef<PassiveTreeDataset | null>(null);
  const [dataset, setDataset] = useState<PassiveTreeDataset>(initialDataset);
  const [ascendancyCatalog, setAscendancyCatalog] = useState<AscendancyCatalog | null>(null);
  const [activeAscendancyId, setActiveAscendancyId] = useState<string | null>(null);
  const [officialLoading, setOfficialLoading] = useState<boolean>(initialMode === "official");
  const [officialLoadError, setOfficialLoadError] = useState<string | null>(null);
  const [startNodeId, setStartNodeId] = useState<string>(
    resolvedSampleInitial?.startNodeId ??
      initialDataset.graph.classStarts[0]?.startNodeId ??
      initialDataset.graph.nodes[0]?.id ??
      ""
  );
  const [targetNodeIds, setTargetNodeIds] = useState<string[]>(
    resolvedSampleInitial?.targetNodeIds ?? []
  );
  const [inspectedNodeId, setInspectedNodeId] = useState<string | null>(
    resolvedSampleInitial?.inspectedNodeId ??
      initialDataset.graph.classStarts[0]?.startNodeId ??
      null
  );
  const [focusRequest, setFocusRequest] = useState<FocusRequest | null>(() =>
    resolvedSampleInitial?.focusNodeId
      ? { nodeId: resolvedSampleInitial.focusNodeId, seq: 1 }
      : null
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [pointBudget, setPointBudget] = useState<number>(
    resolvedSampleInitial?.budget ?? (initialMode === "official" ? 40 : 8)
  );
  const [benefitWeights, setBenefitWeights] = useState<Record<string, number>>({});
  const [importErrors, setImportErrors] = useState<PassiveTreeImportError[]>([]);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [exportPngStatus, setExportPngStatus] = useState<string | null>(null);
  const [exportingPng, setExportingPng] = useState(false);
  const [showRawAttributeLabels, setShowRawAttributeLabels] = useState(false);
  const [shareStatus, setShareStatus] = useState<string | null>(null);
  const [highlightMode, setHighlightMode] = useState<CanvasHighlightMode>("none");
  const [buildNameInput, setBuildNameInput] = useState("");
  const [editingBuildId, setEditingBuildId] = useState<string | null>(null);
  const [editingBuildName, setEditingBuildName] = useState("");
  const [buildLibraryStatus, setBuildLibraryStatus] = useState<string | null>(null);
  const [skillCatalog, setSkillCatalog] = useState<SkillCatalog | null>(null);
  const [skillCatalogLoading, setSkillCatalogLoading] = useState<boolean>(true);
  const [skillCatalogError, setSkillCatalogError] = useState<string | null>(null);
  const [skillLinks, setSkillLinks] = useState<SkillLinkGroup[]>(
    () => initialShareParams?.links ?? []
  );

  const savedBuildsRaw = useSyncExternalStore(
    subscribeSavedBuilds,
    getSavedBuildsSnapshot,
    () => ""
  );
  const savedBuilds = useMemo(() => parseSavedBuildLibrary(savedBuildsRaw), [savedBuildsRaw]);
  const [savedBaselinePlan, setSavedBaselinePlan] = useState<{
    label: string;
    plan: RoutePlanResult;
  } | null>(null);
  const [previewScheme, setPreviewScheme] = useState<"A" | "B">("B");

  const graphIndex = useMemo(() => buildGraphIndex(dataset.graph), [dataset.graph]);
  const attributeCatalog = useMemo(() => collectAttributeCatalog(dataset.graph), [dataset.graph]);
  const skillGemById = useMemo(() => {
    const map = new Map<string, SkillGemEntry>();
    if (skillCatalog) {
      for (const gem of skillCatalog.gems) {
        map.set(gem.id, gem);
      }
    }
    return map;
  }, [skillCatalog]);
  const skillLinksSummary = useMemo(
    () => evaluateBuildSkillLinks(skillLinks, skillGemById),
    [skillLinks, skillGemById]
  );

  const quickCandidateNodes = useMemo(
    () =>
      dataset.graph.nodes.filter((n) => n.kind === "notable" || n.kind === "keystone").slice(0, 8),
    [dataset.graph.nodes]
  );

  const searchResults = useMemo(
    () => searchPassiveNodes(dataset.graph, searchQuery, 20),
    [dataset.graph, searchQuery]
  );
  const searchSynonymTerms = useMemo(
    () => expandBilingualQuery(searchQuery).matchedSynonyms,
    [searchQuery]
  );
  const highlightedNodeIds = useMemo(
    () => computeHighlightedNodeIds(dataset.graph, highlightMode, searchQuery),
    [dataset.graph, highlightMode, searchQuery]
  );

  const route = useMemo(
    () =>
      planPassiveRoute(graphIndex, {
        startNodeId,
        targetNodeIds,
        pointBudget,
        benefitWeights,
      }),
    [benefitWeights, graphIndex, pointBudget, startNodeId, targetNodeIds]
  );

  const defaultBaselinePlan = useMemo(
    () =>
      planPassiveRoute(graphIndex, {
        startNodeId,
        targetNodeIds,
        pointBudget,
        benefitWeights: {},
      }),
    [graphIndex, pointBudget, startNodeId, targetNodeIds]
  );

  const schemeALabel = savedBaselinePlan?.label ?? "最小点数基线";
  const schemeAPlan = savedBaselinePlan?.plan ?? defaultBaselinePlan;
  const comparison = useMemo(
    () => comparePassiveRoutes(schemeALabel, schemeAPlan, "当前方案", route),
    [route, schemeALabel, schemeAPlan]
  );

  const displayedRoute = previewScheme === "A" ? schemeAPlan : route;
  const routeNodeSet = useMemo(
    () => new Set(displayedRoute.selectedNodeIds),
    [displayedRoute.selectedNodeIds]
  );
  const routeEdgeKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const edge of displayedRoute.selectedEdges) {
      keys.add(canonicalEdgeKey(edge.from, edge.to));
    }
    return keys;
  }, [displayedRoute.selectedEdges]);

  const inspectedNode: PassiveNode | null = inspectedNodeId
    ? (graphIndex.nodesById.get(inspectedNodeId) ?? null)
    : null;

  const activateDataset = useCallback(
    (
      nextDataset: PassiveTreeDataset,
      options?: {
        notice?: string;
        ascendancyId?: string | null;
        defaultBudget?: number;
        shareParams?: PassiveTreeShareParams;
      }
    ) => {
      const defaultBudget =
        options?.defaultBudget ??
        (options?.ascendancyId ? 8 : nextDataset.origin === "verified-official" ? 40 : 8);
      const restored = resolveRestoredPlanState(
        nextDataset.graph,
        defaultBudget,
        options?.shareParams
      );
      setDataset(nextDataset);
      setActiveAscendancyId(options?.ascendancyId ?? null);
      setStartNodeId(restored.startNodeId);
      setTargetNodeIds(restored.targetNodeIds);
      setInspectedNodeId(restored.inspectedNodeId);
      setFocusRequest(restored.focusNodeId ? { nodeId: restored.focusNodeId, seq: 1 } : null);
      setSearchQuery("");
      setPointBudget(restored.budget);
      setBenefitWeights({});
      setSavedBaselinePlan(null);
      setPreviewScheme("B");
      setExportStatus(null);
      setShareStatus(null);
      setImportErrors([]);
      setImportSuccess(options?.notice ?? null);
    },
    []
  );

  const fetchOfficialDataset = useCallback(async (): Promise<PassiveTreeDataset> => {
    if (officialDatasetRef.current) {
      return officialDatasetRef.current;
    }
    const response = await fetch("/api/passive-tree/official");
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} loading official PoE2 passive tree`);
    }
    const payload = (await response.json()) as PassiveTreeGraph;
    const officialDataset = createOfficialPassiveTreeDataset(payload);
    officialDatasetRef.current = officialDataset;
    return officialDataset;
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/skills")
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status} loading PoE2 skills catalog`);
        }
        return (await res.json()) as SkillCatalog;
      })
      .then((catalog) => {
        if (!cancelled) {
          setSkillCatalog(catalog);
          setSkillCatalogError(null);
          setSkillCatalogLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setSkillCatalogError(err instanceof Error ? err.message : String(err));
          setSkillCatalogLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (initialMode !== "official") {
      return;
    }
    let cancelled = false;
    const wantAscendancyId = initialShareParams?.asc;
    const mergedShareParams: PassiveTreeShareParams | undefined =
      initialShareParams || initialFocusNodeId
        ? { ...initialShareParams, node: initialShareParams?.node ?? initialFocusNodeId }
        : undefined;

    if (!wantAscendancyId) {
      fetchOfficialDataset()
        .then((officialDataset) => {
          if (!cancelled) {
            activateDataset(officialDataset, { shareParams: mergedShareParams });
            setOfficialLoadError(null);
            setOfficialLoading(false);
          }
        })
        .catch((err: unknown) => {
          if (!cancelled) {
            setOfficialLoadError(err instanceof Error ? err.message : String(err));
            setOfficialLoading(false);
          }
        });
    } else {
      // Pre-warm main tree cache in background without overriding requested ascendancy
      fetchOfficialDataset()
        .then(() => {
          if (!cancelled) {
            setOfficialLoadError(null);
          }
        })
        .catch(() => {
          // Handled if user switches back to main tree
        });
    }

    fetch("/api/passive-tree/ascendancies")
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status} loading ascendancies`);
        }
        return (await res.json()) as AscendancyCatalog;
      })
      .then((catalog) => {
        if (cancelled) return;
        setAscendancyCatalog(catalog);
        if (wantAscendancyId) {
          const entry = catalog.ascendancies.find((a) => a.ascendancyId === wantAscendancyId);
          if (entry) {
            activateDataset(createAscendancyDataset(entry), {
              ascendancyId: entry.ascendancyId,
              defaultBudget: 8,
              shareParams: mergedShareParams,
            });
          } else if (officialDatasetRef.current) {
            activateDataset(officialDatasetRef.current, { shareParams: mergedShareParams });
          }
          setOfficialLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled && wantAscendancyId) {
          setOfficialLoadError(err instanceof Error ? err.message : String(err));
          setOfficialLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activateDataset, fetchOfficialDataset, initialFocusNodeId, initialMode, initialShareParams]);

  const handleSelectOfficialDataset = async () => {
    if (officialDatasetRef.current) {
      activateDataset(officialDatasetRef.current);
      setOfficialLoadError(null);
      return;
    }
    setOfficialLoading(true);
    setOfficialLoadError(null);
    try {
      const officialDataset = await fetchOfficialDataset();
      activateDataset(officialDataset);
    } catch (err: unknown) {
      setOfficialLoadError(err instanceof Error ? err.message : String(err));
    } finally {
      setOfficialLoading(false);
    }
  };

  const handleAscendancyChange = async (ascendancyId: string) => {
    if (!ascendancyId) {
      await handleSelectOfficialDataset();
      return;
    }
    const found = ascendancyCatalog?.ascendancies.find((a) => a.ascendancyId === ascendancyId);
    if (!found) return;
    activateDataset(createAscendancyDataset(found), {
      ascendancyId: found.ascendancyId,
      defaultBudget: 8,
      notice: `已切换至 ${found.className} · ${found.name} 升华天赋盘（${found.graph.nodes.length} 节点）`,
    });
  };

  const focusAndInspectNode = (nodeId: string) => {
    setInspectedNodeId(nodeId);
    setFocusRequest((prev) => ({ nodeId, seq: (prev?.seq ?? 0) + 1 }));
  };

  const toggleTargetNode = (nodeId: string) => {
    if (nodeId === startNodeId) return;
    setTargetNodeIds((prev) =>
      prev.includes(nodeId) ? prev.filter((id) => id !== nodeId) : [...prev, nodeId]
    );
  };

  const handleClassStartChange = (nextClassId: string) => {
    const found = dataset.graph.classStarts.find((cs) => cs.classId === nextClassId);
    if (!found) return;
    setStartNodeId(found.startNodeId);
    setTargetNodeIds((prev) => prev.filter((id) => id !== found.startNodeId));
    setSavedBaselinePlan(null);
    setPreviewScheme("B");
    focusAndInspectNode(found.startNodeId);
  };

  const handleJsonUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const text = await file.text();
    const result = parseAndImportPassiveTreeJson(text, file.name);
    if (!result.ok) {
      setImportErrors(result.errors);
      setImportSuccess(null);
      return;
    }

    if (result.restoredPlanConfig) {
      const cfg = result.restoredPlanConfig;
      setDataset(result.dataset);
      setStartNodeId(cfg.startNodeId);
      setTargetNodeIds(cfg.targetNodeIds);
      setInspectedNodeId(cfg.startNodeId);
      setFocusRequest(null);
      setSearchQuery("");
      setPointBudget(cfg.pointBudget ?? 8);
      setBenefitWeights(cfg.benefitWeights);
      setSavedBaselinePlan(null);
      setPreviewScheme("B");
      setExportStatus(null);
      setImportErrors([]);
      setImportSuccess(
        `已导入并还原规划方案 ${file.name}（目标 ${cfg.targetNodeIds.length} 个，预算 ${cfg.pointBudget ?? "未限"}）`
      );
      return;
    }

    activateDataset(result.dataset, {
      notice: `已导入 ${file.name}（${result.dataset.graph.nodes.length} 节点，${result.dataset.graph.edges.length} 边）`,
    });
  };

  const handleExportJson = () => {
    const bundle = createPassiveTreeExportBundle({
      datasetMeta: {
        datasetId: dataset.datasetId,
        label: dataset.label,
        origin: dataset.origin,
        isSample: dataset.isSample,
        licenseVerified: dataset.licenseVerified,
      },
      graph: dataset.graph,
      planConfig: {
        startNodeId,
        targetNodeIds,
        pointBudget,
        benefitWeights,
        benefitStrength: 0.45,
      },
      planResult: route,
    });

    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "poe2-passive-plan.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setExportStatus(`已导出 poe2-passive-plan.json（${bundle.planResult.allocatedPoints} 点）`);
  };

  const handleExportPng = async () => {
    setExportingPng(true);
    try {
      await exportBuildCardPng({
        graph: dataset.graph,
        route,
        datasetLabel: dataset.label,
        startNodeId,
        targetNodeIds,
        showRawAttributeLabels,
        skillLinkSummaries: skillLinksSummary.groups.map((group) => ({
          activeLabel: group.activeGem.zhName
            ? `${group.activeGem.zhName} (${group.activeGem.name})`
            : group.activeGem.name,
          supportLabels: group.supports.map((s) => s.gem.zhName ?? s.gem.name),
          costMultiplierPct: group.costMultiplierPct,
          spiritReservation: group.spiritReservation,
        })),
        totalSpiritReservation: skillLinksSummary.totalSpiritReservation,
      });
      setExportPngStatus(`已生成构筑分享图 poe2-build-card.png（${route.allocatedPoints} 点）`);
    } catch {
      setExportPngStatus("导出 PNG 分享图失败，请检查浏览器 Canvas 支持。");
    } finally {
      setExportingPng(false);
    }
  };

  const formatAttrLabel = (key: string, label?: string) =>
    showRawAttributeLabels ? (label ?? key) : localizeAttributeLabel(key, label);

  const handleCopyShareUrl = async () => {
    const shareQuery = encodeShareQueryParams({
      dataset: dataset.isSample ? "sample" : "official",
      asc: activeAscendancyId ?? undefined,
      start: startNodeId || undefined,
      targets: targetNodeIds,
      budget: pointBudget,
      links: skillLinks.length > 0 ? skillLinks : undefined,
    });
    const pathWithQuery = `/passive-tree${shareQuery}`;
    window.history.replaceState(null, "", pathWithQuery);
    const fullUrl = `${window.location.origin}${pathWithQuery}`;
    try {
      await navigator.clipboard?.writeText(fullUrl);
    } catch {
      // Headless or restricted browsers may deny clipboard access while URL sync succeeds
    }
    setShareStatus(`已生成分享链接（已同步浏览器地址栏：${pathWithQuery}）`);
  };

  const handleSaveCurrentBuild = () => {
    const fallbackName = activeAscendancyId
      ? `${dataset.label.split("（")[0]} (${targetNodeIds.length} 目标)`
      : `${dataset.graph.classStarts.find((cs) => cs.startNodeId === startNodeId)?.name ?? "Main"} 构筑 (${targetNodeIds.length} 目标)`;
    const nextName = buildNameInput.trim() || fallbackName;
    const entry: SavedPassiveBuild = {
      id: `build-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: nextName.slice(0, 80),
      datasetId: dataset.datasetId,
      ascendancyId: activeAscendancyId,
      startNodeId,
      targetNodeIds,
      pointBudget,
      benefitWeights,
      ...(skillLinks.length > 0 ? { skillLinks } : {}),
      savedAt: new Date().toISOString().slice(0, 10),
    };
    writeSavedBuildsToStorage(upsertSavedBuild(savedBuilds, entry));
    setBuildNameInput("");
    setBuildLibraryStatus(`已保存本地构筑「${entry.name}」`);
  };

  const handleLoadSavedBuild = async (build: SavedPassiveBuild) => {
    setSkillLinks(build.skillLinks ?? []);
    const sharePayload: PassiveTreeShareParams = {
      start: build.startNodeId,
      targets: build.targetNodeIds,
      budget: build.pointBudget,
    };
    if (build.ascendancyId && ascendancyCatalog) {
      const entry = ascendancyCatalog.ascendancies.find(
        (a) => a.ascendancyId === build.ascendancyId
      );
      if (entry) {
        activateDataset(createAscendancyDataset(entry), {
          ascendancyId: entry.ascendancyId,
          defaultBudget: build.pointBudget,
          shareParams: sharePayload,
          notice: `已加载本地构筑「${build.name}」`,
        });
        setBenefitWeights(build.benefitWeights);
        return;
      }
    }
    if (build.datasetId === "builtin-sample-10") {
      activateDataset(initialDataset, {
        defaultBudget: build.pointBudget,
        shareParams: sharePayload,
        notice: `已加载本地构筑「${build.name}」`,
      });
      setBenefitWeights(build.benefitWeights);
      return;
    }
    const official = await fetchOfficialDataset();
    activateDataset(official, {
      defaultBudget: build.pointBudget,
      shareParams: sharePayload,
      notice: `已加载本地构筑「${build.name}」`,
    });
    setBenefitWeights(build.benefitWeights);
  };

  const handleCompareSavedBuild = (build: SavedPassiveBuild) => {
    if (build.datasetId !== dataset.datasetId) {
      setBuildLibraryStatus("请先切换至该构筑对应的数据源/升华盘后再设为对比基线。");
      return;
    }
    const plan = planPassiveRoute(graphIndex, {
      startNodeId: build.startNodeId,
      targetNodeIds: build.targetNodeIds,
      pointBudget: build.pointBudget,
      benefitWeights: build.benefitWeights,
    });
    setSavedBaselinePlan({ label: build.name, plan });
    setBuildLibraryStatus(`已将「${build.name}」设为 A04 对比基线`);
  };

  const handleConfirmRenameBuild = (id: string) => {
    if (!editingBuildName.trim()) {
      setEditingBuildId(null);
      return;
    }
    writeSavedBuildsToStorage(renameSavedBuild(savedBuilds, id, editingBuildName));
    setEditingBuildId(null);
    setEditingBuildName("");
  };

  const handleDeleteSavedBuild = (build: SavedPassiveBuild) => {
    writeSavedBuildsToStorage(deleteSavedBuild(savedBuilds, build.id));
    setBuildLibraryStatus(`已删除构筑「${build.name}」`);
  };

  const activeClassId =
    dataset.graph.classStarts.find((cs) => cs.startNodeId === startNodeId)?.classId ??
    dataset.graph.classStarts[0]?.classId ??
    "";

  const currentClassAscendancies = useMemo(() => {
    if (!ascendancyCatalog || !activeClassId || activeAscendancyId) return [];
    return ascendancyCatalog.ascendancies.filter((a) => a.classId === activeClassId);
  }, [activeAscendancyId, activeClassId, ascendancyCatalog]);

  const routeStatusText =
    targetNodeIds.length === 0 ? "请选择目标节点" : route.reachable ? "已连通" : "不可达";

  return (
    <div className="space-y-5">
      {/* Top status badges & dataset / import toolbar */}
      <section className="space-y-3 rounded-xl border border-white/10 bg-[#17171c] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {dataset.isSample ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-xs font-medium text-amber-300">
                <GitFork className="h-3.5 w-3.5" aria-hidden />
                示例数据（非真实游戏数据）
              </span>
            ) : (
              <span
                data-testid="official-data-badge"
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300"
              >
                已核实官方数据（PoE2 {dataset.graph.metadata.gameVersion}）
              </span>
            )}
            {officialLoading ? (
              <span
                data-testid="official-loading"
                className="rounded-full border border-sky-500/40 bg-sky-500/15 px-3 py-1 text-xs text-sky-200"
              >
                正在加载 PoE2 1.0.0 官方天赋树...
              </span>
            ) : null}
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">
              Zod 图数据校验通过
            </span>
            <span className="rounded-full border border-zinc-700 bg-zinc-950 px-3 py-1 text-xs text-zinc-300">
              {dataset.label}
            </span>
          </div>

          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
            <label className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 focus-within:ring-2 focus-within:ring-amber-400">
              <Upload className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden />
              <span>导入 JSON</span>
              <input
                type="file"
                accept=".json,application/json"
                data-testid="json-file-input"
                onChange={handleJsonUpload}
                className="sr-only"
              />
            </label>
            <Button
              type="button"
              size="sm"
              variant="outline"
              data-testid="export-json-btn"
              onClick={handleExportJson}
              className="h-auto min-h-[38px] justify-center px-3 py-1.5 text-xs"
            >
              <Download className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden />
              <span>导出 JSON</span>
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              data-testid="copy-share-url-btn"
              onClick={handleCopyShareUrl}
              className="h-auto min-h-[38px] justify-center px-3 py-1.5 text-xs"
            >
              <Share2 className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden />
              <span>复制分享链接</span>
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              data-testid="export-png-btn"
              disabled={exportingPng}
              onClick={handleExportPng}
              className="h-auto min-h-[38px] justify-center px-3 py-1.5 text-xs"
            >
              <ImageIcon className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden />
              <span>{exportingPng ? "生成中..." : "导出分享图"}</span>
            </Button>
          </div>
        </div>

        {shareStatus ? (
          <p data-testid="share-url-status" className="text-xs text-sky-300 break-all">
            {shareStatus}
          </p>
        ) : null}

        {exportStatus ? (
          <p data-testid="export-status" className="text-xs text-emerald-300">
            {exportStatus}
          </p>
        ) : null}

        {exportPngStatus ? (
          <p data-testid="export-png-status" className="text-xs text-emerald-300">
            {exportPngStatus}
          </p>
        ) : null}

        <div className="flex flex-nowrap items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:pb-0">
          <span className="shrink-0 text-xs text-zinc-400">数据源切换：</span>
          <Button
            type="button"
            size="sm"
            variant={
              dataset.origin === "verified-official" && !activeAscendancyId ? "default" : "outline"
            }
            data-testid="dataset-official-poe2"
            disabled={officialLoading}
            onClick={handleSelectOfficialDataset}
            className="shrink-0"
          >
            PoE2 1.0.0 官方树
          </Button>
          <Button
            type="button"
            size="sm"
            variant={dataset.datasetId === "builtin-sample-10" ? "default" : "outline"}
            data-testid="dataset-sample-10"
            onClick={() => activateDataset(initialDataset)}
            className="shrink-0"
          >
            10 节点示例
          </Button>
          <Button
            type="button"
            size="sm"
            variant={dataset.datasetId === "synthetic-500" ? "default" : "outline"}
            data-testid="dataset-synthetic-500"
            onClick={() => activateDataset(createSyntheticDataset(500))}
            className="shrink-0"
          >
            500 节点合成
          </Button>
          <Button
            type="button"
            size="sm"
            variant={dataset.datasetId === "synthetic-1600" ? "default" : "outline"}
            data-testid="dataset-synthetic-1600"
            onClick={() => activateDataset(createSyntheticDataset(1600))}
            className="shrink-0"
          >
            1600 节点合成
          </Button>
        </div>

        {dataset.graph.metadata.disclaimer ? (
          <p data-testid="official-disclaimer" className="text-xs text-zinc-400">
            {dataset.graph.metadata.disclaimer}
          </p>
        ) : null}

        {officialLoadError ? (
          <p data-testid="official-load-error" className="text-xs text-red-300">
            官方天赋树加载失败（已保留内置示例树）：{officialLoadError}
          </p>
        ) : null}
      </section>

      {importErrors.length > 0 ? (
        <section
          role="alert"
          data-testid="import-error"
          className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200 space-y-1.5"
        >
          <div className="flex items-center gap-2 font-semibold text-red-300">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden />
            <span>JSON 导入失败（已阻止无效图数据）</span>
          </div>
          <ul className="list-disc pl-5 space-y-1 text-xs">
            {importErrors.map((err, idx) => (
              <li key={`${err.code}-${idx}`}>{err.message}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {importSuccess ? (
        <section
          data-testid="import-success"
          className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-200"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden />
          <span>{importSuccess}</span>
        </section>
      ) : null}

      {/* Sticky mobile quick-jump navigation strip */}
      <nav
        data-testid="mobile-planner-quick-nav"
        aria-label="移动端规划区快速跳转"
        className="sticky top-14 z-20 -mx-1 flex items-center gap-1.5 overflow-x-auto no-scrollbar rounded-lg border border-zinc-800 bg-zinc-950/90 px-2.5 py-2 backdrop-blur lg:hidden"
      >
        {[
          { href: "#planner-canvas", label: "天赋画布" },
          { href: "#planner-search", label: "节点搜索" },
          { href: "#planner-route", label: "路线结果" },
          { href: "#planner-compare", label: "方案对比" },
        ].map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="inline-flex min-h-[34px] shrink-0 items-center rounded-md border border-zinc-700/80 bg-zinc-900 px-3 text-xs font-medium text-zinc-200 transition-colors hover:border-amber-400/60 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            {item.label}
          </a>
        ))}
      </nav>

      {/* Main mobile-first 1-col -> desktop 2-col layout */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* Left: Canvas 2D + Cluster Highlight Bar + Inspected Node Inspector */}
        <div id="planner-canvas" className="min-w-0 space-y-4 scroll-mt-28">
          <section
            data-testid="canvas-highlight-bar"
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-900/60 p-3 text-xs"
          >
            <div className="flex w-full flex-nowrap items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:w-auto sm:flex-wrap sm:pb-0">
              <span className="shrink-0 text-zinc-400">画布集群高亮：</span>
              {(
                [
                  ["none", "无高亮"],
                  ["keystone", "基石"],
                  ["notable", "核心"],
                  ["jewel_socket", "珠宝槽"],
                  ["search", "高亮搜索"],
                ] as Array<[CanvasHighlightMode, string]>
              ).map(([mode, label]) => (
                <Button
                  key={mode}
                  type="button"
                  size="sm"
                  variant={highlightMode === mode ? "default" : "outline"}
                  data-testid={`highlight-mode-${mode}`}
                  onClick={() => setHighlightMode(mode)}
                  className="h-7 shrink-0 px-2.5 text-xs"
                >
                  {label}
                </Button>
              ))}
            </div>

            <div className="flex w-full flex-nowrap items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:w-auto sm:flex-wrap sm:pb-0">
              {HIGHLIGHT_QUICK_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  data-testid={`highlight-chip-${chip}`}
                  onClick={() => {
                    setSearchQuery(chip);
                    setHighlightMode("search");
                  }}
                  className="min-h-[28px] shrink-0 rounded border border-zinc-700 bg-zinc-950 px-2.5 py-0.5 text-[11px] text-zinc-300 hover:border-pink-400 hover:text-pink-300"
                >
                  #{chip}
                </button>
              ))}
              {highlightMode !== "none" ? (
                <span
                  data-testid="highlight-match-count"
                  className="shrink-0 tabular-nums text-pink-300 font-medium"
                >
                  已高亮 {highlightedNodeIds.size} 个
                </span>
              ) : null}
            </div>
          </section>

          <PassiveTreeCanvas
            key={dataset.datasetId}
            graph={dataset.graph}
            startNodeId={startNodeId}
            targetNodeIds={targetNodeIds}
            routeNodeIds={routeNodeSet}
            routeEdgeKeys={routeEdgeKeys}
            highlightedNodeIds={highlightedNodeIds}
            inspectedNodeId={inspectedNodeId}
            focusRequest={focusRequest}
            onSelectNode={(nodeId) => setInspectedNodeId(nodeId)}
            onToggleTarget={toggleTargetNode}
          />

          <section
            data-testid="inspected-node"
            className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 space-y-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs text-zinc-400">当前查看节点</p>
                {inspectedNode ? (
                  <p className="text-sm font-semibold text-zinc-100 break-words">
                    {inspectedNode.name}{" "}
                    <code className="text-xs font-normal text-amber-300">({inspectedNode.id})</code>
                  </p>
                ) : (
                  <p className="text-sm text-zinc-400">未选中节点</p>
                )}
              </div>

              {inspectedNode && inspectedNode.id !== startNodeId ? (
                <Button
                  type="button"
                  size="sm"
                  variant={targetNodeIds.includes(inspectedNode.id) ? "secondary" : "default"}
                  data-testid="toggle-inspected-target"
                  onClick={() => toggleTargetNode(inspectedNode.id)}
                >
                  {targetNodeIds.includes(inspectedNode.id) ? "取消目标" : "设为目标"}
                </Button>
              ) : null}
            </div>

            {inspectedNode ? (
              <div className="space-y-1 text-xs text-zinc-300">
                <p className="text-zinc-400">
                  类型：{inspectedNode.kind} · 点数代价：{inspectedNode.cost}
                </p>
                {inspectedNode.description ? (
                  <p className="leading-relaxed break-words text-zinc-300">
                    {inspectedNode.description}
                  </p>
                ) : null}
                {inspectedNode.attributes.length > 0 ? (
                  <ul className="flex flex-wrap gap-2 pt-1">
                    {inspectedNode.attributes.map((attr) => (
                      <li
                        key={attr.key}
                        className="rounded border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-xs leading-snug break-words text-zinc-200"
                      >
                        {formatAttrLabel(attr.key, attr.label)}: +{attr.value}
                        {attr.unit ?? ""}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}
          </section>
        </div>

        {/* Right: T03 Search, T04 Start/Targets, A03 Budget/Weights, A02 Route Summary */}
        <aside className="min-w-0 space-y-4">
          {/* T03 Search & Locate */}
          <section
            id="planner-search"
            className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 space-y-3 scroll-mt-28"
          >
            <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
              <Search className="h-4 w-4 text-amber-400" aria-hidden />
              <span>节点搜索与定位（T03）</span>
            </h2>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="输入中英文名称、简称（ES/狂热誓言）或 ID..."
              data-testid="node-search-input"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />

            {searchSynonymTerms.length > 0 ? (
              <div
                data-testid="planner-search-synonyms"
                className="flex flex-wrap items-center gap-1 text-[11px] text-amber-200"
              >
                <Sparkles className="h-3 w-3 text-amber-400 shrink-0" aria-hidden />
                <span>双语扩展：</span>
                {searchSynonymTerms.slice(0, 4).map((term) => (
                  <span
                    key={term}
                    className="rounded border border-amber-500/40 bg-zinc-950 px-1.5 py-0.5 text-amber-300"
                  >
                    {term}
                  </span>
                ))}
              </div>
            ) : null}

            {searchQuery.trim().length > 0 ? (
              searchResults.length > 0 ? (
                <ul
                  data-testid="search-results"
                  className="max-h-48 overflow-y-auto space-y-1.5 pr-1"
                >
                  {searchResults.map((node) => (
                    <li
                      key={node.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs"
                    >
                      <button
                        type="button"
                        onClick={() => focusAndInspectNode(node.id)}
                        className="min-w-0 flex-1 text-left hover:text-amber-300 focus-visible:outline-none focus-visible:text-amber-300"
                      >
                        <span className="block truncate font-medium text-zinc-100">
                          {node.name}
                        </span>
                        <span className="block truncate text-zinc-400">
                          {node.id} · {node.kind}
                        </span>
                      </button>
                      {node.id !== startNodeId ? (
                        <Button
                          type="button"
                          size="sm"
                          variant={targetNodeIds.includes(node.id) ? "secondary" : "outline"}
                          onClick={() => toggleTargetNode(node.id)}
                          className="h-7 px-2 text-xs shrink-0"
                        >
                          {targetNodeIds.includes(node.id) ? "已选" : "+ 目标"}
                        </Button>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <p data-testid="search-empty" className="text-xs text-zinc-400">
                  未找到匹配的节点
                </p>
              )
            ) : null}
          </section>

          {/* T04 Class Start & Multi-Target */}
          <section className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-zinc-100">起点与目标节点（T04）</h2>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                data-testid="reset-targets"
                onClick={() => setTargetNodeIds([])}
                disabled={targetNodeIds.length === 0}
                className="h-7 px-2 text-xs"
              >
                <RotateCcw className="h-3 w-3" aria-hidden />
                <span>重置目标</span>
              </Button>
            </div>

            <div className="space-y-1">
              <label htmlFor="class-start-select" className="block text-xs text-zinc-400">
                职业起点
              </label>
              <select
                id="class-start-select"
                data-testid="class-start-select"
                value={activeClassId}
                onChange={(e) => handleClassStartChange(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                {dataset.graph.classStarts.map((cs) => (
                  <option key={cs.classId} value={cs.classId}>
                    {cs.name} ({cs.startNodeId})
                  </option>
                ))}
              </select>
            </div>

            {ascendancyCatalog && dataset.origin === "verified-official" ? (
              <div
                data-testid="ascendancy-panel"
                className="space-y-2 rounded-lg border border-zinc-800 bg-zinc-950/70 p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="ascendancy-select" className="text-xs font-medium text-zinc-300">
                    升华天赋盘（PoE2 1.0.0 · {ascendancyCatalog.ascendancies.length} 分支）
                  </label>
                  {activeAscendancyId ? (
                    <button
                      type="button"
                      data-testid="return-main-tree-btn"
                      onClick={() => handleAscendancyChange("")}
                      className="shrink-0 text-xs text-amber-400 hover:underline"
                    >
                      返回主天赋树
                    </button>
                  ) : null}
                </div>
                <select
                  id="ascendancy-select"
                  data-testid="ascendancy-select"
                  value={activeAscendancyId ?? ""}
                  onChange={(e) => handleAscendancyChange(e.target.value)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-400"
                >
                  <option value="">主天赋树（4481 节点）</option>
                  {ascendancyCatalog.ascendancies.map((asc) => (
                    <option key={asc.ascendancyId} value={asc.ascendancyId}>
                      {asc.className} · {asc.name} ({asc.graph.nodes.length} 节点)
                    </option>
                  ))}
                </select>

                {currentClassAscendancies.length > 0 ? (
                  <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:pb-0">
                    {currentClassAscendancies.map((asc) => (
                      <button
                        key={asc.ascendancyId}
                        type="button"
                        data-testid={`quick-asc-${asc.ascendancyId}`}
                        onClick={() => handleAscendancyChange(asc.ascendancyId)}
                        className="min-h-[32px] shrink-0 rounded border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-[11px] text-zinc-200 hover:border-amber-400 hover:text-amber-300"
                      >
                        {asc.name}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}

            {quickCandidateNodes.length > 0 ? (
              <div className="space-y-1.5">
                <p className="text-xs text-zinc-400">快捷选择核心 / 基石节点</p>
                <div className="flex flex-wrap gap-1.5">
                  {quickCandidateNodes.map((node) => {
                    const active = targetNodeIds.includes(node.id);
                    return (
                      <button
                        key={node.id}
                        type="button"
                        data-testid={`quick-target-${node.id}`}
                        onClick={() => toggleTargetNode(node.id)}
                        className={`rounded-md border px-2 py-1 text-xs transition-colors ${
                          active
                            ? "border-amber-500/60 bg-amber-500/20 text-amber-200"
                            : "border-zinc-700 bg-zinc-950 text-zinc-300 hover:bg-zinc-800"
                        }`}
                      >
                        {node.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            <div className="space-y-1.5">
              <p className="text-xs text-zinc-400">已选目标（{targetNodeIds.length}）</p>
              <div data-testid="target-list" className="flex flex-wrap gap-1.5">
                {targetNodeIds.length === 0 ? (
                  <span className="text-xs text-zinc-500">尚未添加目标节点</span>
                ) : (
                  targetNodeIds.map((id) => {
                    const node = graphIndex.nodesById.get(id);
                    return (
                      <span
                        key={id}
                        className="inline-flex items-center gap-1 rounded-full border border-sky-500/40 bg-sky-500/15 px-2.5 py-0.5 text-xs text-sky-200"
                      >
                        <button
                          type="button"
                          onClick={() => focusAndInspectNode(id)}
                          className="hover:underline"
                        >
                          {node?.name ?? id}
                        </button>
                        <button
                          type="button"
                          aria-label={`移除目标 ${id}`}
                          onClick={() => toggleTargetNode(id)}
                          className="text-sky-300 hover:text-white"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    );
                  })
                )}
              </div>
            </div>
          </section>

          {/* A03 Budget & Benefit Weights */}
          <section className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 space-y-3">
            <h2 className="text-sm font-semibold text-zinc-100">点数预算与收益权重（A03）</h2>
            <div className="space-y-1">
              <label htmlFor="budget-input" className="block text-xs text-zinc-400">
                点数预算上限
              </label>
              <input
                id="budget-input"
                type="number"
                min={0}
                step={1}
                data-testid="budget-input"
                value={pointBudget}
                onChange={(e) => {
                  const val = Number.parseInt(e.target.value, 10);
                  setPointBudget(Number.isFinite(val) && val >= 0 ? val : 0);
                }}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            {attributeCatalog.length > 0 ? (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="min-w-0 text-xs text-zinc-400">
                    属性收益权重（非负，影响路线偏好）
                  </p>
                  <button
                    type="button"
                    data-testid="toggle-attr-en"
                    onClick={() => setShowRawAttributeLabels((prev) => !prev)}
                    className="shrink-0 rounded border border-zinc-700 bg-zinc-950 px-2 py-0.5 text-[11px] text-zinc-300 hover:border-amber-400/50 hover:text-amber-300"
                  >
                    {showRawAttributeLabels ? "中文译名" : "英文原文"}
                  </button>
                </div>
                <div className="max-h-52 overflow-y-auto space-y-2 pr-1">
                  {attributeCatalog.map((attr) => (
                    <div
                      key={attr.key}
                      className="flex items-center justify-between gap-2.5 text-xs"
                    >
                      <label
                        htmlFor={`weight-${attr.key}`}
                        className="min-w-0 flex-1 break-words leading-snug text-zinc-300"
                      >
                        {formatAttrLabel(attr.key, attr.label)}
                      </label>
                      <input
                        id={`weight-${attr.key}`}
                        type="number"
                        min={0}
                        step={0.5}
                        data-testid={`weight-input-${attr.key}`}
                        value={benefitWeights[attr.key] ?? 0}
                        onChange={(e) => {
                          const nextVal = Number.parseFloat(e.target.value);
                          setBenefitWeights((prev) => ({
                            ...prev,
                            [attr.key]: Number.isFinite(nextVal) && nextVal >= 0 ? nextVal : 0,
                          }));
                        }}
                        className="w-20 shrink-0 rounded border border-zinc-700 bg-zinc-950 px-2 py-1 text-right tabular-nums text-zinc-100"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </section>

          {/* A02 + A03 Route Output */}
          <section
            id="planner-route"
            className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 space-y-3 scroll-mt-28"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-zinc-100">路线规划结果（A02 / A03）</h2>
              <span
                data-testid="route-status"
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  targetNodeIds.length === 0
                    ? "bg-zinc-800 text-zinc-300"
                    : route.reachable
                      ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                      : "bg-red-500/15 text-red-300 border border-red-500/30"
                }`}
              >
                {routeStatusText}
              </span>
            </div>

            {!route.reachable ? (
              <div
                role="alert"
                data-testid="unreachable-alert"
                className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200"
              >
                以下目标节点从当前起点不可达：{route.unreachableTargets.join(", ")}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="min-w-0 rounded-lg border border-zinc-800 bg-zinc-950 p-2.5">
                    <p className="text-zinc-400">已分配点数（共享仅计1次）</p>
                    <p
                      data-testid="allocated-points"
                      className="mt-1 text-lg font-bold tabular-nums text-zinc-50"
                    >
                      {route.allocatedPoints}
                    </p>
                  </div>
                  <div className="min-w-0 rounded-lg border border-zinc-800 bg-zinc-950 p-2.5">
                    <p className="text-zinc-400">加权收益分</p>
                    <p
                      data-testid="benefit-score"
                      className="mt-1 text-lg font-bold tabular-nums text-amber-300"
                    >
                      {route.totalBenefitScore.toFixed(1)}
                    </p>
                  </div>
                </div>

                {route.overBudget ? (
                  <div
                    role="alert"
                    data-testid="over-budget-alert"
                    className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-2.5 text-xs text-amber-200"
                  >
                    超出预算 {route.overBudgetBy} 点（预算上限 {route.pointBudget} 点）
                  </div>
                ) : null}

                {route.attributeSummary.length > 0 ? (
                  <div className="space-y-1.5 text-xs">
                    <p className="text-zinc-400">累计属性收益</p>
                    <ul data-testid="attribute-summary-list" className="space-y-1.5">
                      {route.attributeSummary.map((item) => (
                        <li
                          key={item.key}
                          className="flex items-start justify-between gap-3 rounded border border-zinc-800/70 bg-zinc-950/60 px-2.5 py-1.5"
                        >
                          <span className="min-w-0 flex-1 break-words leading-snug text-zinc-300">
                            {formatAttrLabel(item.key, item.label)}
                          </span>
                          <span className="shrink-0 tabular-nums font-medium text-zinc-100">
                            +{item.totalValue}
                            {item.unit ?? ""}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </>
            )}
          </section>

          {/* A04 Route Comparison */}
          <section
            id="planner-compare"
            data-testid="route-compare-panel"
            className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 space-y-3 scroll-mt-28"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-1.5 text-sm font-semibold text-zinc-100">
                <Scale className="h-4 w-4 text-amber-400" aria-hidden />
                <span>路线方案比较（A04）</span>
              </h2>
              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  data-testid="save-compare-baseline"
                  onClick={() =>
                    setSavedBaselinePlan({
                      label: `快照基线（${route.allocatedPoints} 点）`,
                      plan: route,
                    })
                  }
                  className="h-7 px-2 text-xs"
                >
                  保存当前为基线
                </Button>
                {savedBaselinePlan ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    data-testid="reset-compare-baseline"
                    onClick={() => {
                      setSavedBaselinePlan(null);
                      setPreviewScheme("B");
                    }}
                    className="h-7 px-2 text-xs"
                  >
                    恢复最小点数基线
                  </Button>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 text-xs">
              <Button
                type="button"
                size="sm"
                variant={previewScheme === "A" ? "default" : "outline"}
                data-testid="preview-route-a"
                onClick={() => setPreviewScheme("A")}
                className="h-auto min-h-[30px] max-w-full whitespace-normal px-2.5 py-1 text-left text-xs leading-snug"
              >
                预览方案 A（{comparison.labelA}）
              </Button>
              <Button
                type="button"
                size="sm"
                variant={previewScheme === "B" ? "default" : "outline"}
                data-testid="preview-route-b"
                onClick={() => setPreviewScheme("B")}
                className="h-auto min-h-[30px] max-w-full whitespace-normal px-2.5 py-1 text-left text-xs leading-snug"
              >
                预览方案 B（{comparison.labelB}）
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="min-w-0 rounded-lg border border-zinc-800 bg-zinc-950 p-2.5">
                <p className="text-zinc-400">点数对比（A → B）</p>
                <p
                  data-testid="compare-points-delta"
                  className="mt-1 break-words font-semibold tabular-nums text-zinc-100"
                >
                  {comparison.pointsA} → {comparison.pointsB}（
                  {comparison.pointsDelta >= 0
                    ? `+${comparison.pointsDelta}`
                    : comparison.pointsDelta}
                  ）
                </p>
                <p className="mt-0.5 break-words text-[11px] tabular-nums text-zinc-400">
                  可行性：{comparison.feasibilityA} / {comparison.feasibilityB}
                </p>
              </div>
              <div className="min-w-0 rounded-lg border border-zinc-800 bg-zinc-950 p-2.5">
                <p className="text-zinc-400">收益分对比（A → B）</p>
                <p
                  data-testid="compare-benefit-delta"
                  className="mt-1 break-words font-semibold tabular-nums text-amber-300"
                >
                  {comparison.benefitScoreA.toFixed(1)} → {comparison.benefitScoreB.toFixed(1)}（
                  {comparison.benefitScoreDelta >= 0
                    ? `+${comparison.benefitScoreDelta.toFixed(1)}`
                    : comparison.benefitScoreDelta.toFixed(1)}
                  ）
                </p>
                <p className="mt-0.5 text-[11px] tabular-nums text-zinc-400">
                  共享节点：{comparison.sharedNodeIds.length}
                </p>
              </div>
            </div>

            <div className="space-y-1 text-xs text-zinc-400">
              <p data-testid="compare-only-a" className="min-w-0 break-words leading-snug">
                仅方案 A 节点（{comparison.onlyInA.length}）：
                {comparison.onlyInA.length > 0 ? comparison.onlyInA.join(", ") : "无"}
              </p>
              <p data-testid="compare-only-b" className="min-w-0 break-words leading-snug">
                仅方案 B 节点（{comparison.onlyInB.length}）：
                {comparison.onlyInB.length > 0 ? comparison.onlyInB.join(", ") : "无"}
              </p>
            </div>
          </section>

          {/* v1.6.0 BD Skill Linker Panel */}
          <SkillLinkerPanel
            skillLinks={skillLinks}
            onChange={setSkillLinks}
            catalog={skillCatalog}
            loading={skillCatalogLoading}
            error={skillCatalogError}
          />

          {/* v1.2.0 Local Saved BD Build Library */}
          <section
            data-testid="build-library-panel"
            className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
                <BookmarkPlus className="h-4 w-4 text-amber-400" aria-hidden />
                <span>本地 BD 方案库（{savedBuilds.length}）</span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={buildNameInput}
                onChange={(e) => setBuildNameInput(e.target.value)}
                placeholder="输入构筑方案名称..."
                data-testid="build-name-input"
                className="min-w-[160px] flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
              <Button
                type="button"
                size="sm"
                variant="default"
                data-testid="save-build-btn"
                onClick={handleSaveCurrentBuild}
                className="h-8 text-xs shrink-0"
              >
                保存当前方案
              </Button>
            </div>

            {buildLibraryStatus ? (
              <p data-testid="build-library-status" className="text-xs text-emerald-300">
                {buildLibraryStatus}
              </p>
            ) : null}

            <div
              data-testid="saved-builds-list"
              className="space-y-2 max-h-60 overflow-y-auto pr-1"
            >
              {savedBuilds.length === 0 ? (
                <p className="text-xs text-zinc-500">
                  暂无本地收藏方案；配置目标后可保存至浏览器本地存储。
                </p>
              ) : (
                savedBuilds.map((build) => (
                  <div
                    key={build.id}
                    data-testid={`saved-build-${build.id}`}
                    className="rounded-lg border border-zinc-800 bg-zinc-950 p-2.5 text-xs space-y-2"
                  >
                    {editingBuildId === build.id ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={editingBuildName}
                          onChange={(e) => setEditingBuildName(e.target.value)}
                          className="min-w-0 flex-1 rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-xs text-zinc-100"
                        />
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => handleConfirmRenameBuild(build.id)}
                          className="h-6 px-2 text-[11px]"
                        >
                          确定
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-2">
                        <span className="min-w-0 flex-1 break-words font-semibold leading-snug text-zinc-100">
                          {build.name}
                        </span>
                        <span className="shrink-0 tabular-nums text-[11px] text-zinc-400">
                          {build.targetNodeIds.length} 目标 · {build.pointBudget} 点
                          {build.skillLinks && build.skillLinks.length > 0
                            ? ` · ${build.skillLinks.length} 组连线`
                            : ""}
                        </span>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-1.5">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        data-testid={`load-build-${build.id}`}
                        onClick={() => handleLoadSavedBuild(build)}
                        className="h-7 px-2.5 text-[11px]"
                      >
                        加载
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        data-testid={`compare-build-${build.id}`}
                        onClick={() => handleCompareSavedBuild(build)}
                        className="h-7 px-2.5 text-[11px]"
                      >
                        设为对比基线
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        data-testid={`rename-build-${build.id}`}
                        onClick={() => {
                          setEditingBuildId(build.id);
                          setEditingBuildName(build.name);
                        }}
                        className="h-7 w-7 p-0 text-[11px]"
                      >
                        <Pencil className="h-3 w-3" aria-hidden />
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        data-testid={`delete-build-${build.id}`}
                        onClick={() => handleDeleteSavedBuild(build)}
                        className="h-7 w-7 p-0 text-[11px] text-red-300 hover:text-red-200"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
