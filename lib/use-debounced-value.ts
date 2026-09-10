import { useState, useEffect } from "react";

/**
 * useDebouncedValue — returns a debounced copy of a rapidly-changing value.
 *
 * Use case: search inputs that drive cloud queries. Without debouncing, every
 * keystroke triggers a new useCachedQuery effect → delta-sync round-trip to
 * Appwrite Cloud. With 300ms debounce, we wait for the user to pause typing
 * before issuing the query — saves ~5-10 reads per search session.
 *
 * Usage:
 *   const [searchInput, setSearchInput] = useState("");
 *   const searchQuery = useDebouncedValue(searchInput, 300);
 *   // Pass `searchQuery` (not `searchInput`) into your Query.startsWith(...)
 *
 * The input field still binds to `searchInput` so the UI feels instant —
 * only the QUERY is debounced.
 */
export function useDebouncedValue<T>(value: T, delayMs: number = 300): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}

export default useDebouncedValue;
