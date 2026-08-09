/**
 * Backward-compatibility shim — the project has migrated from the
 * Emerald Organic palette to the Precision HR (Action Blue) palette.
 *
 * Existing imports of `EmeraldLight` / `EmeraldDark` will resolve to
 * the Precision HR tokens, so screens don't need their import paths
 * rewritten in a single pass. New code should import from
 * `@/constants/precision` directly.
 */
export { PrecisionLight as EmeraldLight } from './precision';
export { PrecisionDark as EmeraldDark } from './precision';
