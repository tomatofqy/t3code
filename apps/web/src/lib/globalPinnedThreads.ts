import * as Schema from "effect/Schema";
import {
  readLocalStorageValue,
  useLocalStorage,
  writeLocalStorageValue,
} from "../hooks/useLocalStorage";

export const GLOBAL_PINNED_THREADS_KEY = "t3code:sidebar:global-pinned-threads";
const EMPTY_KEYS: ReadonlyArray<string> = [];
const GlobalPinnedThreadsSchema = Schema.Array(Schema.String);

export function useGlobalPinnedThreadKeys(): ReadonlyArray<string> {
  const [keys] = useLocalStorage(GLOBAL_PINNED_THREADS_KEY, EMPTY_KEYS, GlobalPinnedThreadsSchema);
  return keys;
}

export function readGlobalPinnedThreadKeys(): ReadonlyArray<string> {
  return readLocalStorageValue(GLOBAL_PINNED_THREADS_KEY, EMPTY_KEYS, GlobalPinnedThreadsSchema);
}

export function isThreadGloballyPinned(threadKey: string): boolean {
  return readGlobalPinnedThreadKeys().includes(threadKey);
}

export function addGlobalPinnedThreadKeys(threadKeys: ReadonlyArray<string>): void {
  if (threadKeys.length === 0) return;
  writeLocalStorageValue(
    GLOBAL_PINNED_THREADS_KEY,
    (current) => {
      const additions = threadKeys.filter((key) => !current.includes(key));
      if (additions.length === 0) return current;
      return [...additions, ...current];
    },
    EMPTY_KEYS,
    GlobalPinnedThreadsSchema,
  );
}

export function removeGlobalPinnedThreadKeys(threadKeys: ReadonlyArray<string>): void {
  if (threadKeys.length === 0) return;
  const toRemove = new Set(threadKeys);
  writeLocalStorageValue(
    GLOBAL_PINNED_THREADS_KEY,
    (current) => {
      const next = current.filter((key) => !toRemove.has(key));
      return next.length === current.length ? current : next;
    },
    EMPTY_KEYS,
    GlobalPinnedThreadsSchema,
  );
}

export function toggleGlobalPinnedThreadKey(threadKey: string): boolean {
  if (isThreadGloballyPinned(threadKey)) {
    removeGlobalPinnedThreadKeys([threadKey]);
    return false;
  }
  addGlobalPinnedThreadKeys([threadKey]);
  return true;
}
