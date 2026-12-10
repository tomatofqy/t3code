import { useGT } from "gt-react";
import { HistoryIcon, SearchIcon, SquarePenIcon, XIcon } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type RefObject,
} from "react";

import { cn } from "~/lib/utils";
import { Button } from "../ui/button";
import { SidebarInput, SidebarMenuButton } from "../ui/sidebar";
import { SharedTooltipTrigger } from "../ui/shared-tooltip";
import { Menu, MenuTrigger, MenuPopup, MenuItem, MenuItemLabel, MenuSeparator } from "../ui/menu";
import { useSearchQueryHistoryStore } from "../../searchQueryHistoryStore";

export interface SidebarThreadHeaderProps {
  hasProjects: boolean;
  pinnedProjectsBar?: ReactNode;
  environmentScope?: ReactNode;
  projectScope: ReactNode;
  onNewThread: (event: ReactMouseEvent) => void;
  newThreadDisabled: boolean;
  newThreadShortcutLabel: string | null | undefined;
  newThreadInProjectShortcutLabel: string | null | undefined;
  showNewThreadInProjectHint: boolean;
  searchInputRef: RefObject<HTMLInputElement | null>;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  onSearchKeyDown: (event: ReactKeyboardEvent<HTMLInputElement>) => void;
  isSearching: boolean;
  searchOpen: boolean;
  onSearchOpenChange: (open: boolean) => void;
  searchResultCount: number;
  activeSearchResultIndex: number;
  onClearSearch: () => void;
}

export function SidebarThreadHeader({
  hasProjects,
  pinnedProjectsBar,
  environmentScope,
  projectScope,
  onNewThread,
  newThreadDisabled,
  newThreadShortcutLabel,
  newThreadInProjectShortcutLabel,
  showNewThreadInProjectHint,
  searchInputRef,
  searchQuery,
  onSearchQueryChange,
  onSearchKeyDown,
  isSearching,
  searchOpen,
  onSearchOpenChange,
  searchResultCount,
  activeSearchResultIndex,
  onClearSearch,
}: SidebarThreadHeaderProps) {
  const gt = useGT();
  const history = useSearchQueryHistoryStore();
  const [historyMenuOpen, setHistoryMenuOpen] = useState(false);
  const historyMenuOpenRef = useRef(false);
  const searchContainerRef = useRef<HTMLDivElement | null>(null);
  const showSearchBar = searchOpen || isSearching || pinnedProjectsBar === undefined;
  const resultsVisible = isSearching && searchResultCount > 0;
  // Shrinking results can remove the active option; never leave aria-activedescendant pointing at it.
  const activeResultExists = resultsVisible && activeSearchResultIndex < searchResultCount;
  const newThreadLabel = newThreadShortcutLabel
    ? gt`New thread (${{ shortcut: newThreadShortcutLabel }})`
    : gt`New thread`;

  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- focuses the newly revealed search input DOM node when search expands
  useEffect(() => {
    if (!searchOpen) return;
    const frameId = requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });
    return () => cancelAnimationFrame(frameId);
  }, [searchInputRef, searchOpen]);

  return (
    <div className="flex items-start gap-1">
      {showSearchBar ? (
        <div
          ref={searchContainerRef}
          onBlur={(event) => {
            if (pinnedProjectsBar === undefined || isSearching || historyMenuOpenRef.current) {
              return;
            }
            const nextTarget = event.relatedTarget;
            if (nextTarget instanceof Node && event.currentTarget.contains(nextTarget)) return;
            onSearchOpenChange(false);
          }}
          className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-md bg-sidebar-row-hover/65 px-2 py-1.5 text-sm font-medium text-sidebar-foreground ring-1 ring-inset ring-sidebar-foreground/15 focus-within:ring-ring/70"
        >
          <SearchIcon className="size-4 shrink-0 text-(--sidebar-icon-color)" />
          <SidebarInput
            ref={searchInputRef}
            nativeInput
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchQueryChange(event.currentTarget.value)}
            onKeyDown={onSearchKeyDown}
            placeholder={gt({ context: "search field placeholder" })`Search`}
            aria-label={gt`Search threads`}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={resultsVisible}
            aria-controls={resultsVisible ? "sidebar-thread-search-results" : undefined}
            aria-activedescendant={
              activeResultExists
                ? `sidebar-thread-search-result-${activeSearchResultIndex}`
                : undefined
            }
            className="min-w-0 flex-1"
          />
          {history.queries.length > 0 ? (
            <Menu
              open={historyMenuOpen}
              onOpenChange={(open) => {
                historyMenuOpenRef.current = open;
                setHistoryMenuOpen(open);
                if (!open && pinnedProjectsBar !== undefined) {
                  requestAnimationFrame(() => {
                    if (
                      !historyMenuOpenRef.current &&
                      (searchInputRef.current?.value.trim().length ?? 0) === 0 &&
                      !searchContainerRef.current?.contains(document.activeElement)
                    ) {
                      onSearchOpenChange(false);
                    }
                  });
                }
              }}
            >
              <MenuTrigger
                render={
                  <Button
                    size="icon-micro"
                    variant="ghost-muted"
                    aria-label={gt`Recent searches`}
                    onPointerDown={() => {
                      historyMenuOpenRef.current = true;
                    }}
                  />
                }
              >
                <HistoryIcon className="size-3" />
              </MenuTrigger>
              <MenuPopup align="end" finalFocus={searchInputRef}>
                {history.queries.map((query) => (
                  <MenuItem key={query} onClick={() => onSearchQueryChange(query)}>
                    <MenuItemLabel>{query}</MenuItemLabel>
                  </MenuItem>
                ))}
                <MenuSeparator />
                <MenuItem
                  onClick={() => {
                    onSearchQueryChange("");
                    history.clear();
                  }}
                >
                  <MenuItemLabel>{gt`Clear search history`}</MenuItemLabel>
                </MenuItem>
              </MenuPopup>
            </Menu>
          ) : null}
          {isSearching || pinnedProjectsBar !== undefined ? (
            <Button
              type="button"
              size="icon-micro"
              variant="ghost-muted"
              className="shrink-0"
              aria-label={isSearching ? gt`Clear thread search` : gt`Close`}
              onClick={() => {
                if (isSearching) {
                  onClearSearch();
                  searchInputRef.current?.focus();
                } else {
                  onSearchOpenChange(false);
                }
              }}
            >
              <XIcon className="size-3" />
            </Button>
          ) : null}
        </div>
      ) : (
        <div className="flex min-h-8 min-w-0 flex-1 items-center">{pinnedProjectsBar}</div>
      )}
      <div className="flex h-8 shrink-0 items-center">
        {!showSearchBar ? (
          <>
            <span aria-hidden className="mx-0.5 h-4 w-px shrink-0 bg-sidebar-foreground/10" />
            <SidebarHeaderIconButton
              label={gt`Search threads`}
              onClick={() => onSearchOpenChange(true)}
              data-testid="sidebar-search-toggle"
            >
              <SearchIcon className="size-4" />
            </SidebarHeaderIconButton>
          </>
        ) : null}
        {environmentScope}
        {hasProjects ? projectScope : null}
        <SidebarHeaderIconButton
          label={gt`New thread`}
          tooltip={
            showNewThreadInProjectHint ? (
              <span className="flex flex-col gap-0.5">
                <span>{newThreadLabel}</span>
                <span className="text-muted-foreground">
                  {newThreadInProjectShortcutLabel
                    ? gt`New thread in current project: Shift+click (${{ shortcut: newThreadInProjectShortcutLabel }})`
                    : gt`New thread in current project: Shift+click`}
                </span>
              </span>
            ) : (
              newThreadLabel
            )
          }
          disabled={newThreadDisabled}
          onClick={onNewThread}
        >
          <SquarePenIcon />
        </SidebarHeaderIconButton>
      </div>
    </div>
  );
}

export function SidebarHeaderIconButton({
  label,
  tooltip = label,
  className,
  children,
  ...rest
}: {
  label: string;
  tooltip?: ReactNode;
  className?: string | undefined;
  children?: ReactNode;
} & Omit<
  ComponentProps<typeof SidebarMenuButton>,
  "children" | "className" | "tooltip" | "isActive" | "aria-label"
>) {
  return (
    <SharedTooltipTrigger
      render={
        <SidebarMenuButton
          size="icon"
          type="button"
          aria-label={label}
          {...rest}
          className={cn("relative size-7 shrink-0", className)}
        />
      }
      label={tooltip}
    >
      {children}
      <span
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 size-[max(100%,3rem)] -translate-1/2 pointer-fine:hidden"
      />
    </SharedTooltipTrigger>
  );
}
