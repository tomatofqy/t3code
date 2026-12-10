import * as Schema from "effect/Schema";
import {
  readLocalStorageValue,
  useLocalStorage,
  writeLocalStorageValue,
} from "../hooks/useLocalStorage";

export const GLOBAL_PINNED_THREADS_KEY = "t3code:sidebar:global-pinned-threads";
export const ENV_PINNED_THREADS_KEY = "t3code:sidebar:env-pinned-threads";
export const ENV_SCOPE_KEYS_KEY = "t3code:sidebar:env-machine-scope-keys";
export const PINNED_ENV_SCOPES_KEY = "t3code:sidebar:pinned-env-machine-scopes";
export const PINNED_PROJECT_ORDER_KEY = "t3code:sidebar:pinned-project-order";

const EMPTY_KEYS: ReadonlyArray<string> = [];
const StringArraySchema = Schema.Array(Schema.String);

function addUniqueFront(storageKey: string, keys: ReadonlyArray<string>): void {
  if (keys.length === 0) return;
  writeLocalStorageValue(
    storageKey,
    (current) => {
      const additions = keys.filter((key) => !current.includes(key));
      if (additions.length === 0) return current;
      return [...additions, ...current];
    },
    EMPTY_KEYS,
    StringArraySchema,
  );
}

function removeKeys(storageKey: string, keys: ReadonlyArray<string>): void {
  if (keys.length === 0) return;
  const toRemove = new Set(keys);
  writeLocalStorageValue(
    storageKey,
    (current) => {
      const next = current.filter((key) => !toRemove.has(key));
      return next.length === current.length ? current : next;
    },
    EMPTY_KEYS,
    StringArraySchema,
  );
}

export function useGlobalPinnedThreadKeys(): ReadonlyArray<string> {
  const [keys] = useLocalStorage(GLOBAL_PINNED_THREADS_KEY, EMPTY_KEYS, StringArraySchema);
  return keys;
}

export function readGlobalPinnedThreadKeys(): ReadonlyArray<string> {
  return readLocalStorageValue(GLOBAL_PINNED_THREADS_KEY, EMPTY_KEYS, StringArraySchema);
}

export function isThreadGloballyPinned(threadKey: string): boolean {
  return readGlobalPinnedThreadKeys().includes(threadKey);
}

export function addGlobalPinnedThreadKeys(threadKeys: ReadonlyArray<string>): void {
  addUniqueFront(GLOBAL_PINNED_THREADS_KEY, threadKeys);
}

export function removeGlobalPinnedThreadKeys(threadKeys: ReadonlyArray<string>): void {
  removeKeys(GLOBAL_PINNED_THREADS_KEY, threadKeys);
}

export function useEnvPinnedThreadKeys(): ReadonlyArray<string> {
  const [keys] = useLocalStorage(ENV_PINNED_THREADS_KEY, EMPTY_KEYS, StringArraySchema);
  return keys;
}

export function readEnvPinnedThreadKeys(): ReadonlyArray<string> {
  return readLocalStorageValue(ENV_PINNED_THREADS_KEY, EMPTY_KEYS, StringArraySchema);
}

export function isThreadEnvPinned(threadKey: string): boolean {
  return readEnvPinnedThreadKeys().includes(threadKey);
}

export function addEnvPinnedThreadKeys(threadKeys: ReadonlyArray<string>): void {
  addUniqueFront(ENV_PINNED_THREADS_KEY, threadKeys);
}

export function removeEnvPinnedThreadKeys(threadKeys: ReadonlyArray<string>): void {
  removeKeys(ENV_PINNED_THREADS_KEY, threadKeys);
}

export function clearAllCustomThreadPins(threadKeys: ReadonlyArray<string>): void {
  removeGlobalPinnedThreadKeys(threadKeys);
  removeEnvPinnedThreadKeys(threadKeys);
}

export function useEnvScopeKeys(): readonly [
  ReadonlyArray<string>,
  (value: ReadonlyArray<string> | ((prev: ReadonlyArray<string>) => ReadonlyArray<string>)) => void,
] {
  return useLocalStorage(ENV_SCOPE_KEYS_KEY, EMPTY_KEYS, StringArraySchema);
}

export function usePinnedEnvScopeKeys(): ReadonlyArray<string> {
  const [keys] = useLocalStorage(PINNED_ENV_SCOPES_KEY, EMPTY_KEYS, StringArraySchema);
  return keys;
}

export function usePinnedProjectOrder(): readonly [
  ReadonlyArray<string>,
  (value: ReadonlyArray<string> | ((prev: ReadonlyArray<string>) => ReadonlyArray<string>)) => void,
] {
  return useLocalStorage(PINNED_PROJECT_ORDER_KEY, EMPTY_KEYS, StringArraySchema);
}

export function togglePinnedEnvScopeKey(scopeKey: string): void {
  const current = readLocalStorageValue(PINNED_ENV_SCOPES_KEY, EMPTY_KEYS, StringArraySchema);
  if (current.includes(scopeKey)) {
    removeKeys(PINNED_ENV_SCOPES_KEY, [scopeKey]);
  } else {
    addUniqueFront(PINNED_ENV_SCOPES_KEY, [scopeKey]);
  }
}

export function getCustomPinMenuCopy(input: {
  readonly isZh: boolean;
  readonly envName?: string;
}): {
  readonly globalPin: string;
  readonly globalUnpin: string;
  readonly envPin: string;
  readonly envUnpin: string;
  readonly envFilterOn: string;
  readonly envFilterOff: string;
} {
  if (input.isZh) {
    return {
      globalPin: "全局置顶",
      globalUnpin: "取消全局置顶",
      envPin: input.envName ? `按环境置顶 (${input.envName})` : "按环境置顶",
      envUnpin: input.envName ? `取消环境置顶 (${input.envName})` : "取消环境置顶",
      envFilterOn: input.envName ? `按环境过滤：${input.envName}` : "按当前环境过滤",
      envFilterOff: "显示全部环境",
    };
  }
  return {
    globalPin: "Pin globally",
    globalUnpin: "Unpin globally",
    envPin: input.envName ? `Pin in ${input.envName}` : "Pin in environment",
    envUnpin: input.envName ? `Unpin from ${input.envName}` : "Unpin from environment",
    envFilterOn: input.envName ? `Filter by ${input.envName}` : "Filter by environment",
    envFilterOff: "Show all environments",
  };
}

export function getCustomUnpinText(input: {
  readonly isZh: boolean;
  readonly kind: "global" | "env";
  readonly targetName: string;
}): string {
  const globalText = input.isZh ? "取消全局置顶" : "Unpin globally";
  const envText = input.isZh
    ? `取消环境置顶 · ${input.targetName}`
    : `Unpin from ${input.targetName}`;
  return input.kind === "global" ? globalText : envText;
}

export function getEnvTriggerText(input: {
  readonly isZh: boolean;
  readonly activeNames: readonly string[];
}): string {
  const defaultText = input.isZh ? "按环境过滤" : "Filter by environment";
  if (input.activeNames.length === 0) return defaultText;
  const joined = input.activeNames.join(", ");
  const activeText = input.isZh ? `环境：${joined}` : `Environment: ${joined}`;
  return activeText;
}

export function getPinnedProjectsDockCopy(input: { readonly isZh: boolean }): {
  readonly dockName: string;
  readonly emptyAction: string;
  readonly emptyGuide: string;
  readonly clickToReset: string;
  readonly clickToSelect: string;
  readonly formatActivity: (attentionCount: number, workingCount: number) => string | null;
} {
  if (input.isZh) {
    return {
      dockName: "置顶项目",
      emptyAction: "置顶项目",
      emptyGuide: "在项目列表中置顶常用项目，直接显示在此处快速切换",
      clickToReset: "再次点击显示全部 · 拖动排序 · 右键更多",
      clickToSelect: "点击切换 · 拖动排序 · Shift+点击多选 · 右键更多",
      formatActivity: (attentionCount, workingCount) => {
        const parts: string[] = [];
        if (attentionCount > 0) parts.push(`${attentionCount} 待回复`);
        if (workingCount > 0) parts.push(`${workingCount} 工作中`);
        return parts.length > 0 ? parts.join(" · ") : null;
      },
    };
  }
  return {
    dockName: "Pinned projects",
    emptyAction: "Pin projects",
    emptyGuide: "Pin favorite projects to switch quickly from the top bar",
    clickToReset: "Click again to show all · Drag to reorder · Right-click for more",
    clickToSelect: "Click to filter · Drag to reorder · Shift+click multi-select · Right-click for more",
    formatActivity: (attentionCount, workingCount) => {
      const parts: string[] = [];
      if (attentionCount > 0) parts.push(`${attentionCount} needs reply`);
      if (workingCount > 0) parts.push(`${workingCount} working`);
      return parts.length > 0 ? parts.join(" · ") : null;
    },
  };
}

export function getScopedEmptyCopy(input: {
  readonly isZh: boolean;
  readonly scopeName: string;
  readonly settledCount: number;
  readonly snoozedCount: number;
}): {
  readonly note: string;
  readonly action: string;
  readonly actionKind: "settled" | "snoozed" | "clear";
} {
  if (input.settledCount > 0) {
    return input.isZh
      ? {
          note: `${input.scopeName} 暂无未搞定会话（${input.settledCount} 条在下方「已搞定」中）`,
          action: "展开已搞定",
          actionKind: "settled",
        }
      : {
          note: `No active threads in ${input.scopeName} (${input.settledCount} in Settled below)`,
          action: "Show settled",
          actionKind: "settled",
        };
  }
  if (input.snoozedCount > 0) {
    return input.isZh
      ? {
          note: `${input.scopeName} 暂无活跃会话（${input.snoozedCount} 条在「稍后处理」中）`,
          action: "展开稍后处理",
          actionKind: "snoozed",
        }
      : {
          note: `No active threads in ${input.scopeName} (${input.snoozedCount} snoozed)`,
          action: "Show snoozed",
          actionKind: "snoozed",
        };
  }
  return input.isZh
    ? {
        note: `${input.scopeName} 暂无会话`,
        action: "显示全部",
        actionKind: "clear",
      }
    : {
        note: `No threads in ${input.scopeName}`,
        action: "Show all",
        actionKind: "clear",
      };
}

export function getActiveSpaceCopy(input: {
  readonly isZh: boolean;
  readonly projectNames: readonly string[];
  readonly envNames: readonly string[];
}): {
  readonly name: string;
  readonly secondary: string | null;
  readonly clearAction: string;
} {
  const projectPart = input.projectNames.join(", ");
  const envPart = input.envNames.join(", ");
  const name =
    projectPart && envPart ? `${projectPart} · ${envPart}` : projectPart || envPart;
  const secondary = input.isZh
    ? projectPart && envPart
      ? `项目：${projectPart} · 环境：${envPart}`
      : projectPart
        ? `当前项目 Space · 点击 × 显示全部`
        : `当前环境 Space · 点击 × 显示全部`
    : projectPart && envPart
      ? `Projects: ${projectPart} · Environments: ${envPart}`
      : projectPart
        ? "Current project space · Click × to show all"
        : "Current environment space · Click × to show all";
  const clearAction = input.isZh ? "退出当前 Space（显示全部）" : "Exit space (show all)";
  return { name, secondary, clearAction };
}

export function getPrimarySpaceSectionName(input: {
  readonly isZh: boolean;
  readonly projectScopeCount: number;
  readonly envScopeCount: number;
}): string {
  if (input.projectScopeCount > 0) {
    const projectName = input.isZh
      ? "当前项目"
      : input.projectScopeCount > 1
        ? "Current projects"
        : "Current project";
    return projectName;
  }
  if (input.envScopeCount > 0) {
    const envName = input.isZh
      ? "当前环境"
      : input.envScopeCount > 1
        ? "Current environments"
        : "Current environment";
    return envName;
  }
  const activeName = input.isZh ? "活跃会话" : "Active";
  return activeName;
}
