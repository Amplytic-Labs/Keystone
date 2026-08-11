/**
 * calendar.tsx — A dumb calendar renderer for React Native.
 *
 * CONTRACT
 * --------
 *   The calendar knows NOTHING about holidays, employees, scope, sources,
 *   names, or APIs. It renders exactly what you pass in `data` and reports
 *   two things back: date taps (`onDatePress`) and ranged-cap drags
 *   (`onRangeChange`). Everything else is the parent's job.
 *
 *   type CalendarItem = {
 *     date: string;        // ISO "YYYY-MM-DD" — start (also the item's id)
 *     date2?: string;      // ISO "YYYY-MM-DD" — end. Present ⇒ ranged strip
 *     color: string;       // hex. Calendar paints, never interprets.
 *     ...any other keys are ignored by the calendar.
 *   };
 *
 *   type CalendarProps = {
 *     data: CalendarItem[];
 *     year?: number;                          // defaults to current year
 *     editable?: boolean;                     // default false — gates cap drag
 *     onDatePress?: (date: string) => void;
 *     onRangeChange?: (id: string, newStart: string, newEnd: string) => void;
 *     firstDayOfWeek?: 0 | 1;                 // 0 = Sunday (default), 1 = Monday
 *     locale?: string;
 *     longPressMs?: number;                   // default 380
 *   };
 *
 * RENDERING
 * ---------
 *   • Single-day item (`date` only):
 *       Full squircle cell fill in `color`, white day number. NOT draggable.
 *       To move it, change `data`.
 *   • Ranged item (`date` + `date2`):
 *       Squircle start cap + soft strip body + squircle end cap, all in `color`.
 *       When `editable`, caps are long-press-and-draggable with LIVE preview
 *       (the strip resizes as the finger moves). On release → `onRangeChange`.
 *
 *   The calendar keeps NO selection state. Tapping a date only fires
 *   `onDatePress`; it never mutates anything.
 *
 * Drop-in for Expo Go. Pure React Native core (View/Text/Pressable/
 * PanResponder). No heroui-native, reanimated, or gesture-handler.
 *
 * Place at:  components/ui/calendar.tsx
 */

/* The "latest-value ref" pattern (syncing `ref.current = value` during render
 * so stable useCallback handlers can read freshest props without being
 * re-created) is intentional and safe: every ref is read ONLY inside event
 * handlers / PanResponder callbacks (which fire after commit), never during
 * render. The React Compiler's `react-hooks/refs` rule flags this, so it's
 * disabled for this file. */
/* eslint-disable react-hooks/refs */

import React, {
  useCallback,
  useMemo,
  useRef,
  useState,
  memo,
} from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  PanResponder,
  type ViewStyle,
  type GestureResponderEvent,
} from "react-native";

/* ========================================================================== */
/*  Public types                                                               */
/* ========================================================================== */

export type ISODate = string; // "YYYY-MM-DD"

/**
 * One row of calendar data. `date` is the start AND the identity of the item.
 * `date2` present ⇒ ranged strip. `color` is the only thing the calendar does
 * with the item — it paints, never interprets. Any other keys (Name, scope,
 * employeeId, source, …) are passed through untouched and ignored.
 */
export interface CalendarItem {
  date: ISODate;
  date2?: ISODate;
  color: string;
  [key: string]: unknown;
}

export interface CalendarProps {
  data: CalendarItem[];
  /** Year to open on. Defaults to the current real year. */
  year?: number;
  /** When true, ranged-item caps can be long-pressed and dragged. */
  editable?: boolean;
  /** Fires on every date tap. The calendar does nothing else with the tap. */
  onDatePress?: (date: ISODate) => void;
  /**
   * Fires when a ranged cap is long-pressed-dragged and released. `id` is the
   * item's `date` (its identity). The parent should update the item's
   * `date`/`date2` in its `data` array; the calendar re-renders from props.
   */
  onRangeChange?: (id: ISODate, newStart: ISODate, newEnd: ISODate) => void;
  firstDayOfWeek?: 0 | 1;
  locale?: string;
  /** Long-press threshold (ms) before cap drag activates. Default 380. */
  longPressMs?: number;
  className?: string;
  style?: ViewStyle;
  testID?: string;
}

/* ========================================================================== */
/*  Constants                                                                  */
/* ========================================================================== */

const SQUIRCLE_RADIUS = 12;
const WEEKDAY_SIZE = 11;
const HEADING_SIZE = 15;
const NAV_CHEVRON_SIZE = 24;
const ROW_GAP = 4; // weekRow.marginBottom — vertical separation between rows
const COL_GAP = 4; // weekRow.gap — horizontal separation between columns (== ROW_GAP)
const STRIP_SOFT_ALPHA = 0.18;
/** Strip inset from the cell's top/bottom edge (px). Keeps a visible gap
 *  between strips in adjacent rows so each row reads as its own pill. */
const STRIP_INSET = 2;

const EMPTY_ITEMS: readonly CalendarItem[] = Object.freeze([]) as CalendarItem[];

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/* ========================================================================== */
/*  Date helpers — all ISO string comparisons, zero Date allocation            */
/* ========================================================================== */

function parseISO(iso: ISODate): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function toISO(d: Date): ISODate {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function todayISO(): ISODate {
  return toISO(new Date());
}

function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

function dayOfWeek(d: Date): number {
  return d.getDay();
}

function buildMonthGrid(year: number, month: number, firstDayOfWeek: 0 | 1): Date[][] {
  const first = new Date(year, month, 1);
  const offset = (dayOfWeek(first) - firstDayOfWeek + 7) % 7;
  const gridStart = addDays(first, -offset);
  const weeks: Date[][] = [];
  let cursor = gridStart;
  for (let w = 0; w < 6; w++) {
    const row: Date[] = [];
    for (let d = 0; d < 7; d++) {
      row.push(cursor);
      cursor = addDays(cursor, 1);
    }
    weeks.push(row);
  }
  return weeks;
}

function weekdayLabels(firstDayOfWeek: 0 | 1, locale = "en-US"): string[] {
  const base = firstDayOfWeek === 1 ? [1, 2, 3, 4, 5, 6, 0] : [0, 1, 2, 3, 4, 5, 6];
  try {
    return base.map((idx) => {
      const d = new Date(2024, 0, 7 + idx);
      return new Intl.DateTimeFormat(locale, { weekday: "narrow" }).format(d);
    });
  } catch {
    return firstDayOfWeek === 1
      ? ["M", "T", "W", "T", "F", "S", "S"]
      : ["S", "M", "T", "W", "T", "F", "S"];
  }
}

function withAlpha(hex: string, alpha: number): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return hex;
  const num = parseInt(m[1], 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function readHexLuma(hex: string): number | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const num = parseInt(m[1], 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

/* ========================================================================== */
/*  Internal normalized item                                                   */
/* ========================================================================== */

interface NormItem {
  id: ISODate;       // === start (the item's identity per the contract)
  start: ISODate;
  end: ISODate;      // === start for single-day
  ranged: boolean;   // false ⇒ single-day highlight, never draggable
  color: string;
  soft: string;
}

function normalizeItems(data: readonly CalendarItem[]): NormItem[] {
  const out: NormItem[] = [];
  for (const raw of data) {
    if (!raw || !raw.date) continue;
    const start = raw.date;
    const hasEnd = !!raw.date2 && raw.date2 !== raw.date;
    const end = hasEnd ? (raw.date2 as ISODate) : start;
    // Swap if reversed.
    const [s, e] = start <= end ? [start, end] : [end, start];
    const color = typeof raw.color === "string" ? raw.color : "#dc2626";
    out.push({
      id: s,
      start: s,
      end: e,
      ranged: hasEnd,
      color,
      soft: withAlpha(color, STRIP_SOFT_ALPHA),
    });
  }
  return out;
}

/* ========================================================================== */
/*  Drag state                                                                 */
/* ========================================================================== */

interface DragState {
  itemId: ISODate;
  edge: "start" | "end";
  originStart: ISODate;
  originEnd: ISODate;
  currentIso: ISODate;
}

interface GridMetrics {
  pageX: number;
  pageY: number;
  width: number;
  cellW: number;
  cellH: number;
  rowPitch: number;
}

/* ========================================================================== */
/*  Chevron                                                                    */
/* ========================================================================== */

function Chevron({
  direction,
  size = NAV_CHEVRON_SIZE,
}: {
  direction: "left" | "right";
  size?: number;
}) {
  return (
    <Text
      // @ts-expect-error — className exists on Text at runtime with uniwind
      className="text-foreground"
      style={{
        fontSize: size,
        lineHeight: size,
        fontWeight: "600",
        includeFontPadding: false,
        textAlign: "center",
      }}
    >
      {direction === "left" ? "‹" : "›"}
    </Text>
  );
}

/* ========================================================================== */
/*  Per-cell layer descriptor                                                   */
/* ========================================================================== */

/**
 * One item's visual footprint on a given cell. A cell may carry several
 * layers (overlapping items); the last in the array is rendered on top.
 */
interface CellLayer {
  key: string;
  /** solid fill — used for caps and single-day highlights */
  cap: string;
  /** soft fill — used for the strip body between caps */
  soft: string;
  /** true ⇒ ranged cap (start or end of a multi-day strip) */
  isCap: boolean;
  /** true ⇒ this cell is the start edge of the strip */
  isStart: boolean;
  /** true ⇒ this cell is the end edge of the strip */
  isEnd: boolean;
  /** true ⇒ single-day item (never draggable, full squircle fill) */
  isSingle: boolean;
  /** true ⇒ cap is draggable in editable mode */
  draggable: boolean;
  /** true ⇒ extend the soft body LEFT into the column gap to connect to the
   *  previous cell's body (continuous pill within a row). Caps never bridge. */
  bridgeLeft: boolean;
  /** true ⇒ extend the soft body RIGHT into the column gap. */
  bridgeRight: boolean;
  itemId: ISODate;
}

const EMPTY_LAYERS: readonly CellLayer[] = Object.freeze([]) as CellLayer[];

/* ========================================================================== */
/*  Day cell — memoised, stable props only                                     */
/* ========================================================================== */

interface DayCellProps {
  iso: ISODate;
  dayNumber: number;
  inMonth: boolean;
  isToday: boolean;
  /** Layers for this cell, bottom-to-top. */
  layers: readonly CellLayer[];
  /** True while a cap drag is in progress anywhere on the grid. */
  dragActive: boolean;
  /** True when THIS cell is the live drag target. */
  isDragTarget: boolean;
  /** Fires on tap. */
  onPress: (iso: ISODate) => void;
  /** Long-press on a draggable cap → start drag. */
  onCapLongPress: (itemId: ISODate, edge: "start" | "end", iso: ISODate) => void;
  /** Release after a long-press with NO drag → clear stuck drag state. */
  onCapPressOut: () => void;
  longPressMs: number;
}

const DayCell = memo(function DayCell(props: DayCellProps) {
  const {
    iso,
    dayNumber,
    inMonth,
    isToday,
    layers,
    dragActive,
    isDragTarget,
    onPress,
    onCapLongPress,
    onCapPressOut,
    longPressMs,
  } = props;

  // The topmost solid layer (cap or single) decides the text color.
  let topSolid: CellLayer | null = null;
  for (let i = layers.length - 1; i >= 0; i--) {
    if (layers[i].isCap || layers[i].isSingle) {
      topSolid = layers[i];
      break;
    }
  }

  const handlePress = useCallback(() => {
    onPress(iso);
  }, [iso, onPress]);

  const handleLongPress = useCallback(() => {
    // Pick the topmost draggable cap layer.
    for (let i = layers.length - 1; i >= 0; i--) {
      const l = layers[i];
      if (l.isCap && l.draggable) {
        onCapLongPress(l.itemId, l.isStart ? "start" : "end", iso);
        return;
      }
    }
  }, [iso, layers, onCapLongPress]);

  // Does this cell sit under a dark-enough solid fill that the day number
  // needs white ink for contrast? This is data-driven (depends on the
  // holiday's own hex luma), not chrome — the only colour decision that
  // legitimately varies per-cell at runtime.
  const onDarkFill = !!(
    topSolid &&
    readHexLuma(topSolid.cap) !== null &&
    readHexLuma(topSolid.cap)! < 150
  );

  const showTodayBg = !topSolid && isToday && layers.length === 0;

  return (
    <View style={styles.cellWrapper}>
      {/* --- Item layers (bottom to top) ---
       *  • Single-day: solid FULL squircle (rounded both sides).
       *  • Ranged body: soft, flat corners, bridges column gaps horizontally
       *    so the pill is continuous within a row.
       *  • Ranged cap: solid FULL squircle (rounded BOTH sides), sits on top
       *    of the body at the start/end of the range.
       *  Vertical: inset by STRIP_INSET so rows never touch (no row bridging). */}
      {layers.map((l) => {
        const isSolid = l.isCap || l.isSingle;
        let lTL = 0, lTR = 0, lBL = 0, lBR = 0;
        if (isSolid) {
          // Full squircle — rounded on BOTH sides.
          lTL = lTR = lBL = lBR = SQUIRCLE_RADIUS;
        } else {
          // Body: round the OUTER edges (same radius as the cap) so the body
          // never pokes out beyond the cap's curve. Inner edges stay flat to
          // connect to the next cell's body across the column gap.
          if (l.isStart) { lTL = SQUIRCLE_RADIUS; lBL = SQUIRCLE_RADIUS; }
          if (l.isEnd) { lTR = SQUIRCLE_RADIUS; lBR = SQUIRCLE_RADIUS; }
        }
        // Body bridges the column gap; caps stay within cell bounds.
        const left = isSolid ? 0 : (l.bridgeLeft ? -COL_GAP / 2 : 0);
        const right = isSolid ? 0 : (l.bridgeRight ? -COL_GAP / 2 : 0);
        const isDraggedCap = isDragTarget && l.isCap;
        return (
          <View
            key={l.key}
            style={[
              styles.stripLayer,
              {
                top: STRIP_INSET,
                bottom: STRIP_INSET,
                left,
                right,
                backgroundColor: isSolid ? l.cap : l.soft,
                borderTopLeftRadius: lTL,
                borderTopRightRadius: lTR,
                borderBottomLeftRadius: lBL,
                borderBottomRightRadius: lBR,
                opacity: dragActive && !isSolid ? 0.45 : 1,
                // Drag highlight = elevation/shadow on the dragged cap (no border).
                ...(isDraggedCap
                  ? {
                      elevation: 6,
                      shadowColor: "#000000",
                      shadowOffset: { width: 0, height: 3 },
                      shadowOpacity: 0.35,
                      shadowRadius: 5,
                    }
                  : {}),
              },
            ]}
          />
        );
      })}

      {/* --- Today tint (only when no item covers the cell) ---
       *  bg-foreground/10 = the theme foreground at 10% alpha. Follows the
       *  theme automatically (dark text on light bg, light text on dark bg). */}
      {showTodayBg && (
        <View
          // @ts-expect-error — className exists on View at runtime with uniwind
          className="bg-foreground/10"
          style={[
            styles.stripLayer,
            {
              top: STRIP_INSET,
              bottom: STRIP_INSET,
              left: 0,
              right: 0,
              borderTopLeftRadius: SQUIRCLE_RADIUS,
              borderTopRightRadius: SQUIRCLE_RADIUS,
              borderBottomLeftRadius: SQUIRCLE_RADIUS,
              borderBottomRightRadius: SQUIRCLE_RADIUS,
            },
          ]}
        />
      )}

      {/* --- Pressable content (text) — top layer, handles tap + long-press --- */}
      <Pressable
        onPress={handlePress}
        onLongPress={handleLongPress}
        onPressOut={onCapPressOut}
        delayLongPress={longPressMs}
        accessibilityRole="button"
        accessibilityLabel={iso}
        style={styles.cellPressable}
        android_ripple={{ color: "rgba(128,128,128,0.12)", borderless: true, radius: 24 }}
      >
        <Text
          // @ts-expect-error — className exists on Text at runtime with uniwind
          // CRITICAL: the className MUST be a literal string (or a ternary of
          // literal strings) here at the attribute. uniwind's babel plugin
          // extracts literal className strings at build time to build its style
          // lookup map. Passing a VARIABLE (e.g. className={textClassName})
          // defeats static extraction → no style registered → resolver returns
          // nothing → React Native falls back to its default Text colour
          // (black) on every theme. That was the bug that made every unmarked
          // date render black.
          //
          // Also note: text-muted is NOT a valid text-colour class (muted is a
          // background token in Tailwind/shadcn). The dimmed-text token is
          // text-muted-foreground. Using text-muted silently resolves to
          // nothing → black. Fixed.
          className={
            onDarkFill
              ? "text-white"
              : inMonth
                ? "text-foreground"
                : "text-muted-foreground"
          }
          style={{
            fontSize: 14,
            fontWeight: topSolid || isToday ? "600" : "500",
            includeFontPadding: false,
            textAlign: "center",
            // No `color` key here, ever. className is the sole driver of text
            // colour so it always follows the theme tokens. The white-on-dark
            // contrast case is handled by the `text-white` className branch
            // above — also a literal, also theme-safe (white is white).
          }}
        >
          {dayNumber}
        </Text>
      </Pressable>
    </View>
  );
});

/* ========================================================================== */
/*  Main Calendar                                                              */
/* ========================================================================== */

export function Calendar({
  data = EMPTY_ITEMS,
  year,
  editable = false,
  onDatePress,
  onRangeChange,
  firstDayOfWeek = 0,
  locale = "en-US",
  longPressMs = 380,
  className,
  style,
  testID,
}: CalendarProps) {
  // --- View state (month navigation) ---
  const initial = useMemo(() => {
    const now = new Date();
    return { year: year ?? now.getFullYear(), month: now.getMonth() };
  }, [year]);
  const [view, setView] = useState(initial);

  // --- Editable / callback refs (latest-value pattern) ---
  const editableRef = useRef(editable);
  editableRef.current = editable;
  const onDatePressRef = useRef(onDatePress);
  onDatePressRef.current = onDatePress;
  const onRangeChangeRef = useRef(onRangeChange);
  onRangeChangeRef.current = onRangeChange;

  // --- Normalized items (memoised) ---
  const items = useMemo(() => normalizeItems(data), [data]);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  // --- Drag state ---
  const [drag, setDrag] = useState<DragState | null>(null);
  const dragRef = useRef<DragState | null>(null);
  dragRef.current = drag;
  const gridRef = useRef<View | null>(null);
  const gridMetricsRef = useRef<GridMetrics | null>(null);
  const dragClaimedRef = useRef(false);

  // Weeks ref (read inside stable hit-test).
  const weeksRef = useRef<Date[][]>([[]]);

  // --- Grid measure + hit-test (for drag) ---
  const measureGrid = useCallback((): GridMetrics | null => {
    const node = gridRef.current;
    if (!node) return null;
    const measurable = node as unknown as {
      measure: (cb: (x: number, y: number, w: number, h: number, pageX: number, pageY: number) => void) => void;
    };
    measurable.measure((_x, _y, w, _h, pageX, pageY) => {
      const cellW = (w - 6 * COL_GAP) / 7;
      const cellH = cellW; // aspectRatio: 1
      gridMetricsRef.current = {
        pageX,
        pageY,
        width: w,
        cellW,
        cellH,
        rowPitch: cellH + ROW_GAP,
      };
    });
    return gridMetricsRef.current;
  }, []);

  const hitTest = useCallback((pageX: number, pageY: number): ISODate | null => {
    const m = gridMetricsRef.current;
    if (!m) return null;
    const relX = pageX - m.pageX;
    const relY = pageY - m.pageY;
    let col = Math.floor(relX / (m.cellW + COL_GAP));
    let row = Math.floor(relY / m.rowPitch);
    col = Math.max(0, Math.min(6, col));
    row = Math.max(0, Math.min(5, row));
    const weeks = weeksRef.current;
    const d = weeks?.[row]?.[col];
    return d ? toISO(d) : null;
  }, []);

  // --- Tap handler (stable) — fires onDatePress, nothing else. ---
  const handleSelect = useCallback((iso: ISODate) => {
    onDatePressRef.current?.(iso);
  }, []);

  // --- Cap long-press → start drag (only when editable) ---
  const handleCapLongPress = useCallback(
    (itemId: ISODate, edge: "start" | "end", iso: ISODate) => {
      if (!editableRef.current) return;
      const item = itemsRef.current.find((it) => it.id === itemId);
      if (!item || !item.ranged) return;
      measureGrid();
      setDrag({
        itemId,
        edge,
        originStart: item.start,
        originEnd: item.end,
        currentIso: iso,
      });
    },
    [measureGrid],
  );

  // --- The single drag PanResponder (always attached; self-gates on dragRef) ---
  const dragPanResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponderCapture: (_e, gs) => {
          if (!dragRef.current) return false;
          return Math.abs(gs.dx) > 2 || Math.abs(gs.dy) > 2;
        },
        onMoveShouldSetPanResponder: (_e, gs) => {
          if (!dragRef.current) return false;
          return Math.abs(gs.dx) > 2 || Math.abs(gs.dy) > 2;
        },
        onPanResponderGrant: () => {
          dragClaimedRef.current = true;
        },
        onPanResponderMove: (_e, gs) => {
          const d = dragRef.current;
          if (!d) return;
          const px = (gs as unknown as { moveX: number }).moveX;
          const py = (gs as unknown as { moveY: number }).moveY;
          const hit = hitTest(px, py);
          if (hit && hit !== d.currentIso) {
            setDrag({ ...d, currentIso: hit });
          }
        },
        onPanResponderRelease: () => {
          const d = dragRef.current;
          dragClaimedRef.current = false;
          if (!d) {
            setDrag(null);
            return;
          }
          let start = d.originStart;
          let end = d.originEnd;
          if (d.edge === "start") start = d.currentIso;
          else end = d.currentIso;
          // Swap if the cap crossed past the other end.
          if (start > end) {
            const t = start; start = end; end = t;
          }
          onRangeChangeRef.current?.(d.itemId, start, end);
          setDrag(null);
        },
        onPanResponderTerminationRequest: () => false,
      }),
    [hitTest],
  );

  // Clear a stuck drag (long-press with no move → PanResponder never claimed).
  const handleCapPressOut = useCallback(() => {
    if (dragRef.current && !dragClaimedRef.current) {
      setDrag(null);
    }
  }, []);

  // --- Navigation ---
  const goPrev = useCallback(() => {
    setView((v) =>
      v.month === 0
        ? { year: v.year - 1, month: 11 }
        : { year: v.year, month: v.month - 1 },
    );
  }, []);

  const goNext = useCallback(() => {
    setView((v) =>
      v.month === 11
        ? { year: v.year + 1, month: 0 }
        : { year: v.year, month: v.month + 1 },
    );
  }, []);

  // --- Derived data ---
  const today = useMemo(() => todayISO(), []);
  const weeks = useMemo(
    () => buildMonthGrid(view.year, view.month, firstDayOfWeek),
    [view, firstDayOfWeek],
  );
  weeksRef.current = weeks;

  const wdLabels = useMemo(
    () => weekdayLabels(firstDayOfWeek, locale),
    [firstDayOfWeek, locale],
  );

  // --- Precompute per-cell layers, with live drag override ---
  //  Ranged items produce TWO layers per cap cell: a soft body (bridges column
  //  gaps) below + a solid full-squircle cap on top. Middle cells get body only.
  //  Single-day items get one solid full-squircle layer.
  const layersByDate = useMemo(() => {
    const map = new Map<ISODate, CellLayer[]>();
    for (const it of items) {
      // Apply live drag override for this item.
      let sStart = it.start;
      let sEnd = it.end;
      if (drag?.itemId === it.id) {
        if (drag.edge === "start") sStart = drag.currentIso;
        else sEnd = drag.currentIso;
        if (sStart > sEnd) { const t = sStart; sStart = sEnd; sEnd = t; }
      }
      for (const week of weeks) {
        for (let ci = 0; ci < 7; ci++) {
          const d = week[ci];
          const iso = toISO(d);
          if (iso < sStart || iso > sEnd) continue;
          const isStart = iso === sStart;
          const isEnd = iso === sEnd;
          if (!map.has(iso)) map.set(iso, []);

          if (!it.ranged) {
            // Single-day: one solid full-squircle layer.
            map.get(iso)!.push({
              key: `${it.id}`,
              cap: it.color,
              soft: it.soft,
              isCap: false,
              isStart: true,
              isEnd: true,
              isSingle: true,
              draggable: false,
              bridgeLeft: false,
              bridgeRight: false,
              itemId: it.id,
            });
            continue;
          }

          // Ranged: soft body layer on EVERY cell (bridges column gaps).
          const bridgeLeft = ci > 0 && iso > sStart;
          const bridgeRight = ci < 6 && iso < sEnd;
          map.get(iso)!.push({
            key: `${it.id}-body`,
            cap: it.color,
            soft: it.soft,
            isCap: false,
            isStart,
            isEnd,
            isSingle: false,
            draggable: false,
            bridgeLeft,
            bridgeRight,
            itemId: it.id,
          });

          // Solid full-squircle cap on start/end cells (on top of the body).
          if (isStart || isEnd) {
            map.get(iso)!.push({
              key: `${it.id}-cap`,
              cap: it.color,
              soft: it.soft,
              isCap: true,
              isStart,
              isEnd,
              isSingle: false,
              draggable: editable,
              bridgeLeft: false,
              bridgeRight: false,
              itemId: it.id,
            });
          }
        }
      }
    }
    return map;
  }, [items, weeks, drag, editable]);

  const dragTargetIso = drag?.currentIso ?? null;

  return (
    <View
      testID={testID}
      // @ts-expect-error — className exists on View at runtime with nativewind/uniwind
      className={className}
      style={[styles.root, style]}
    >
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={goPrev}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Previous month"
          // @ts-expect-error — className exists on Pressable at runtime with uniwind
          className="items-center justify-center rounded-xl"
          style={({ pressed }) => [
            styles.navButton,
            pressed && styles.navButtonPressed,
          ]}
        >
          <Chevron direction="left" />
        </Pressable>

        <Text
          // @ts-expect-error — className exists on Text at runtime with uniwind
          className="text-foreground"
          style={{
            fontSize: HEADING_SIZE,
            fontWeight: "600",
            textAlign: "center",
          }}
        >
          {MONTHS[view.month]} {view.year}
        </Text>

        <Pressable
          onPress={goNext}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Next month"
          // @ts-expect-error — className exists on Pressable at runtime with uniwind
          className="items-center justify-center rounded-xl"
          style={({ pressed }) => [
            styles.navButton,
            pressed && styles.navButtonPressed,
          ]}
        >
          <Chevron direction="right" />
        </Pressable>
      </View>

      {/* Weekday row */}
      <View style={styles.weekdayRow}>
        {wdLabels.map((label, i) => (
          <View key={i} style={styles.weekdayCell}>
            <Text
              // @ts-expect-error — className exists on Text at runtime with uniwind
              className="text-muted-foreground"
              style={{
                fontSize: WEEKDAY_SIZE,
                fontWeight: "600",
                textAlign: "center",
                textTransform: "uppercase",
              }}
            >
              {label}
            </Text>
          </View>
        ))}
      </View>

      {/* Day grid — carries the drag PanResponder (self-gates on dragRef). */}
      <View
        ref={gridRef as React.Ref<View>}
        style={styles.grid}
        onLayout={measureGrid}
        {...dragPanResponder.panHandlers}
      >
        {weeks.map((week, wi) => (
          <View key={wi} style={styles.weekRow}>
            {week.map((d) => {
              const iso = toISO(d);
              const inMonth = d.getMonth() === view.month;
              const isToday = iso === today;
              return (
                <DayCell
                  key={iso}
                  iso={iso}
                  dayNumber={d.getDate()}
                  inMonth={inMonth}
                  isToday={isToday}
                  layers={layersByDate.get(iso) ?? EMPTY_LAYERS}
                  dragActive={drag !== null}
                  isDragTarget={dragTargetIso === iso}
                  onPress={handleSelect}
                  onCapLongPress={handleCapLongPress}
                  onCapPressOut={handleCapPressOut}
                  longPressMs={longPressMs}
                />
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

/* ========================================================================== */
/*  Styles                                                                     */
/* ========================================================================== */

const styles = StyleSheet.create({
  root: {
    width: "100%",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    paddingVertical: 8,
    marginBottom: 4,
  },
  navButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  // Translucent neutral tint — reads as "pressed" on both light & dark surfaces
  // without needing a theme hook (keeps Calendar pure-RN per its own contract).
  navButtonPressed: {
    backgroundColor: "rgba(120, 120, 127, 0.18)",
  },
  weekdayRow: {
    flexDirection: "row",
    marginBottom: 2,
  },
  weekdayCell: {
    flex: 1,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  grid: {},
  weekRow: {
    flexDirection: "row",
    gap: COL_GAP,
    marginBottom: ROW_GAP,
  },
  cellWrapper: {
    flex: 1,
    aspectRatio: 0.9, // taller than wide
  },
  stripLayer: {
    position: "absolute",
    // left/right/top/bottom are set inline per-layer.
    zIndex: 1,
  },
  cellPressable: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 3,
  },
});

export default Calendar;
