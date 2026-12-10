import * as Schema from "effect/Schema";
import {
  readLocalStorageValue,
  useLocalStorage,
  writeLocalStorageValue,
} from "../hooks/useLocalStorage";

export const GLOBAL_PINNED_THREADS_KEY = "t3code:sidebar:global-pinned-threads";
export const ENV_PINNED_THREADS_KEY = "t3code:sidebar:env-pinned-threads";
export const MACHINE_PINNED_THREADS_KEY = "t3code:sidebar:machine-pinned-threads";
export const ENV_MACHINE_SCOPE_KEYS_KEY = "t3code:sidebar:env-machine-scope-keys";
export const PINNED_ENV_MACHINE_SCOPES_KEY = "t3code:sidebar:pinned-env-machine-scopes";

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

export function toggleGlobalPinnedThreadKey(threadKey: string): boolean {
  if (isThreadGloballyPinned(threadKey)) {
    removeGlobalPinnedThreadKeys([threadKey]);
    return false;
  }
  addGlobalPinnedThreadKeys([threadKey]);
  return true;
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

export function useMachinePinnedThreadKeys(): ReadonlyArray<string> {
  const [keys] = useLocalStorage(MACHINE_PINNED_THREADS_KEY, EMPTY_KEYS, StringArraySchema);
  return keys;
}

export function readMachinePinnedThreadKeys(): ReadonlyArray<string> {
  return readLocalStorageValue(MACHINE_PINNED_THREADS_KEY, EMPTY_KEYS, StringArraySchema);
}

export function isThreadMachinePinned(threadKey: string): boolean {
  return readMachinePinnedThreadKeys().includes(threadKey);
}

export function addMachinePinnedThreadKeys(threadKeys: ReadonlyArray<string>): void {
  addUniqueFront(MACHINE_PINNED_THREADS_KEY, threadKeys);
}

export function removeMachinePinnedThreadKeys(threadKeys: ReadonlyArray<string>): void {
  removeKeys(MACHINE_PINNED_THREADS_KEY, threadKeys);
}

export function clearAllCustomThreadPins(threadKeys: ReadonlyArray<string>): void {
  removeGlobalPinnedThreadKeys(threadKeys);
  removeEnvPinnedThreadKeys(threadKeys);
  removeMachinePinnedThreadKeys(threadKeys);
}

export function useEnvMachineScopeKeys(): readonly [
  ReadonlyArray<string>,
  (value: ReadonlyArray<string> | ((prev: ReadonlyArray<string>) => ReadonlyArray<string>)) => void,
] {
  return useLocalStorage(ENV_MACHINE_SCOPE_KEYS_KEY, EMPTY_KEYS, StringArraySchema);
}

export function usePinnedEnvMachineScopeKeys(): ReadonlyArray<string> {
  const [keys] = useLocalStorage(PINNED_ENV_MACHINE_SCOPES_KEY, EMPTY_KEYS, StringArraySchema);
  return keys;
}

export function togglePinnedEnvMachineScopeKey(scopeKey: string): void {
  const current = readLocalStorageValue(
    PINNED_ENV_MACHINE_SCOPES_KEY,
    EMPTY_KEYS,
    StringArraySchema,
  );
  if (current.includes(scopeKey)) {
    removeKeys(PINNED_ENV_MACHINE_SCOPES_KEY, [scopeKey]);
  } else {
    addUniqueFront(PINNED_ENV_MACHINE_SCOPES_KEY, [scopeKey]);
  }
}

export function getCustomPinMenuCopy(input: {
  readonly isZh: boolean;
  readonly envName?: string;
  readonly machineName?: string;
}): {
  readonly globalPin: string;
  readonly globalUnpin: string;
  readonly envMachinePinSubmenu: string;
  readonly envPinItem: string;
  readonly machinePinItem: string;
  readonly envMachineFilterSubmenu: string;
  readonly envFilterItem: string;
  readonly machineFilterItem: string;
} {
  if (input.isZh) {
    return {
      globalPin: "全局置顶",
      globalUnpin: "取消全局置顶",
      envMachinePinSubmenu: "按环境 / 机型置顶",
      envPinItem: input.envName ? `环境：${input.envName}` : "按当前环境置顶",
      machinePinItem: input.machineName ? `机型：${input.machineName}` : "按当前机型置顶",
      envMachineFilterSubmenu: "按环境 / 机型过滤",
      envFilterItem: input.envName ? `环境：${input.envName}` : "按当前环境过滤",
      machineFilterItem: input.machineName ? `机型：${input.machineName}` : "按当前机型过滤",
    };
  }
  return {
    globalPin: "Pin globally",
    globalUnpin: "Unpin globally",
    envMachinePinSubmenu: "Pin by environment / machine",
    envPinItem: input.envName ? `Environment: ${input.envName}` : "Pin in environment",
    machinePinItem: input.machineName ? `Machine: ${input.machineName}` : "Pin in machine type",
    envMachineFilterSubmenu: "Filter by environment / machine",
    envFilterItem: input.envName ? `Environment: ${input.envName}` : "Filter by environment",
    machineFilterItem: input.machineName ? `Machine: ${input.machineName}` : "Filter by machine",
  };
}

export function getCustomUnpinText(input: {
  readonly isZh: boolean;
  readonly kind: "global" | "env" | "machine";
  readonly targetName: string;
}): string {
  const globalText = input.isZh ? "取消全局置顶" : "Unpin globally";
  const envText = input.isZh
    ? `取消环境置顶 · ${input.targetName}`
    : `Unpin from ${input.targetName}`;
  const machineText = input.isZh
    ? `取消机型置顶 · ${input.targetName}`
    : `Unpin from ${input.targetName}`;
  if (input.kind === "global") return globalText;
  if (input.kind === "env") return envText;
  return machineText;
}

export function getEnvMachineTriggerText(input: {
  readonly isZh: boolean;
  readonly activeNames: readonly string[];
}): string {
  const defaultText = input.isZh ? "按环境 / 机型过滤" : "Filter by environment / machine";
  if (input.activeNames.length === 0) return defaultText;
  const joined = input.activeNames.join(", ");
  const activeText = input.isZh ? `环境 / 机型：${joined}` : `Environment / machine: ${joined}`;
  return activeText;
}
