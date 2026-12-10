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
