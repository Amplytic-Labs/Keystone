import React from "react";
import { View, Text, Pressable, ActivityIndicator } from "react-native";

/**
 * LoadMoreFooter — shared "Load More" button for use as a FlatList
 * `ListFooterComponent`. Renders only when `hasMore` is true.
 *
 * Why a shared component: 16+ screens across the app need this same
 * pattern (destructure hasMore+loadMore from useCachedQuery, render a
 * footer button). Having one component keeps the visual style
 * consistent and lets us add a loading spinner later without touching
 * every site.
 *
 * Usage:
 *   <FlatList
 *     ...
 *     ListFooterComponent={
 *       <LoadMoreFooter hasMore={hasMore} onLoadMore={loadMore} />
 *     }
 *   />
 */
type LoadMoreFooterProps = {
  hasMore: boolean;
  onLoadMore: () => void;
  /** Optional loading state — if true, shows spinner instead of text */
  loading?: boolean;
  /** Optional label override (default "Load More") */
  label?: string;
};

export function LoadMoreFooter({
  hasMore,
  onLoadMore,
  loading = false,
  label = "Load More",
}: LoadMoreFooterProps) {
  if (!hasMore) return null;
  return (
    <Pressable
      onPress={onLoadMore}
      disabled={loading}
      style={{
        alignItems: "center",
        paddingVertical: 16,
        opacity: loading ? 0.6 : 1,
      }}
    >
      {loading ? (
        <ActivityIndicator color="#FF5A1F" size="small" />
      ) : (
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 14,
            color: "#FF5A1F",
          }}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

export default LoadMoreFooter;
