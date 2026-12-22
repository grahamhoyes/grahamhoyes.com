"use client";

import {
  ReactNode,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import {
  Action,
  KBarAnimator,
  KBarPortal,
  KBarPositioner,
  KBarProvider,
  KBarResults,
  KBarSearch,
  useKBar,
  useMatches,
  useRegisterActions,
} from "kbar";
import {
  BookOpenIcon,
  DocumentTextIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";

import type { SearchEntry } from "@/lib/search";

const subscribe = () => () => {};

// The modifier key's label is only known in the browser, so this is "Ctrl" in
// the static HTML and during hydration
const useModifierKey = () =>
  useSyncExternalStore(
    subscribe,
    () => (/Mac|iPhone|iPad/.test(navigator.userAgent) ? "⌘" : "Ctrl"),
    () => "Ctrl",
  );

/**
 * Fetches the search index, and registers each entry as a kbar action
 */
const SearchActions = () => {
  const router = useRouter();
  const [entries, setEntries] = useState<SearchEntry[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/search.json")
      .then((response) => response.json())
      .then((data: SearchEntry[]) => {
        if (!cancelled) setEntries(data);
      })
      .catch((error) => console.error("Failed to load search index", error));
    return () => {
      cancelled = true;
    };
  }, []);

  const actions = useMemo<Action[]>(
    () =>
      (entries ?? []).map((entry) => ({
        id: entry.id,
        name: entry.title,
        subtitle: entry.subtitle,
        keywords: entry.keywords.join(","),
        section: entry.section,
        icon:
          entry.section === "Recipes" ? (
            <BookOpenIcon className="h-5 w-5" />
          ) : (
            <DocumentTextIcon className="h-5 w-5" />
          ),
        perform: () => router.push(entry.href),
      })),
    [entries, router],
  );

  useRegisterActions(actions, [actions]);

  return null;
};

const Results = () => {
  const { results } = useMatches();
  const { search } = useKBar((state) => ({ search: state.searchQuery }));

  if (results.length === 0) {
    return (
      <div className="px-4 py-6 text-center text-sm text-light-600 dark:text-dark-400">
        {search ? "No results" : "Loading…"}
      </div>
    );
  }

  return (
    <KBarResults
      items={results}
      onRender={({ item, active }) =>
        typeof item === "string" ? (
          <div className="px-4 pb-1 pt-3 text-xs font-semibold uppercase tracking-wider text-light-500 dark:text-dark-400">
            {item}
          </div>
        ) : (
          <div
            className={`mx-2 flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 ${
              active
                ? "bg-primary-50 text-primary-700 dark:bg-dark-700 dark:text-primary-300"
                : "text-light-900 dark:text-dark-100"
            }`}
          >
            <span className="shrink-0 text-light-500 dark:text-dark-400">
              {item.icon}
            </span>
            <div className="min-w-0">
              <div className="truncate font-medium">{item.name}</div>
              {item.subtitle && (
                <div className="truncate text-sm text-light-600 dark:text-dark-400">
                  {item.subtitle}
                </div>
              )}
            </div>
          </div>
        )
      }
    />
  );
};

/**
 * Provides the search dialog, opened with cmd/ctrl+k or the SearchButton
 */
export const SearchProvider = ({ children }: { children: ReactNode }) => (
  <KBarProvider>
    <SearchActions />
    <KBarPortal>
      <KBarPositioner className="z-50 bg-light-900/30 p-4 backdrop-blur-sm dark:bg-black/50">
        <KBarAnimator className="w-full max-w-xl overflow-hidden rounded-xl border border-light-200 bg-white shadow-2xl dark:border-dark-700 dark:bg-dark-800">
          <div className="flex items-center gap-3 border-b border-light-200 px-4 dark:border-dark-700">
            <MagnifyingGlassIcon className="h-5 w-5 shrink-0 text-light-500 dark:text-dark-400" />
            <KBarSearch
              defaultPlaceholder="Search blog posts and recipes…"
              className="w-full border-none bg-transparent px-0 py-4 text-light-900 placeholder-light-500 focus:outline-none focus:ring-0 dark:text-dark-100 dark:placeholder-dark-400"
            />
          </div>
          <div className="pb-2">
            <Results />
          </div>
          <ShortcutTip />
        </KBarAnimator>
      </KBarPositioner>
    </KBarPortal>
    {children}
  </KBarProvider>
);

const ShortcutTip = () => {
  const modifier = useModifierKey();

  return (
    <div className="hidden border-t border-light-200 px-4 py-2 text-xs text-light-500 dark:border-dark-700 dark:text-dark-400 mouse:sm:block">
      Tip: press{" "}
      <kbd className="rounded border border-light-200 px-1.5 py-0.5 font-sans text-xs dark:border-dark-600">
        {modifier} K
      </kbd>{" "}
      to search from any page
    </div>
  );
};

/**
 * A search icon for the header, which opens the search dialog
 */
export const SearchButton = () => {
  const { query } = useKBar();

  return (
    <button
      type="button"
      aria-label="Search"
      aria-keyshortcuts="Control+K Meta+K"
      onClick={() => query.toggle()}
      className="ml-1 h-11 w-11 rounded-lg p-3 text-light-900 hover:bg-light-100 hover:text-primary-600 dark:text-dark-100 dark:hover:bg-dark-800 dark:hover:text-primary-400 sm:ml-4"
    >
      <MagnifyingGlassIcon />
    </button>
  );
};
