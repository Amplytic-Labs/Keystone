/**
 * calendar-showcase.tsx — Company yearly timeline (minimal, contract-driven).
 *
 * THE CONTRACT
 * -----------
 *   The <Calendar> below is a DUMB renderer. It only understands:
 *     { date, date2?, color }  →  painted as a single-day squircle highlight
 *                                 or a ranged cap+strip, in `color`.
 *   Everything else (Name, scope, employeeId, source) lives HERE in the
 *   showcase. The calendar ignores those keys; we read them for the detail
 *   sheet and for choosing the colour.
 *
 *   • Company holiday  → red    (#dc2626)
 *   • Personal holiday → purple (#7c3aed)
 *
 * WHAT THE SHOWCASE DOES
 * ----------------------
 *   • Holds the real holiday list in state.
 *   • Manager mode: editable calendar. Plus button / date tap → add-holiday
 *     detached BottomSheet (name + scope + multi-day Switch + date-pick
 *     rows that open a Calendar in a Popover + Submit/Cancel). Long-press-drag
 *     a ranged cap → calendar fires
 *     onRangeChange → we update the item. Tap a holiday → detail sheet with
 *     a Remove button.
 *   • Employee mode: read-only. Tap a date → detail sheet, no edit buttons.
 *
 *   No religious bundles. No source sub-types. No national/regional split in
 *   the UI. Holidays are just holidays; the colour encodes company vs personal.
 *
 * Paste at:  app/calendar-showcase.tsx
 */

import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  TextInput,
  ScrollView,
  StyleSheet,
} from "react-native";

import {
  Card,
  Button,
  BottomSheet,
  Popover,
  Switch,
  Label,
} from "heroui-native";

import {
  Calendar,
  type CalendarItem,
  type ISODate,
} from "@/components/ui/calendar";

/* ========================================================================== */
/*  Holiday model (showcase-owned — calendar never sees scope/Name)            */
/* ========================================================================== */

type Scope = "company" | "personal";

interface Holiday {
  /** ISO start — ALSO the item identity passed to the calendar as `date`. */
  date: ISODate;
  /** ISO end. Present ⇒ ranged. */
  date2?: ISODate;
  Name: string;
  color: string;        // company=red, personal=purple
  scope: Scope;
  /** Only for personal holidays. */
  employeeId?: string;
}

const COMPANY_COLOR = "#dc2626";   // red-600
const PERSONAL_COLOR = "#7c3aed";  // violet-600

/* ========================================================================== */
/*  ISO → human-readable (for date-pick rows + detail sheet)                    */
/* ========================================================================== */

function fmtHuman(iso: ISODate): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** Short format for chip summaries — no weekday, no year. */
function fmtShort(iso: ISODate): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/* ========================================================================== */
/*  Sample data — visible in the current month                                  */
/* ========================================================================== */

function buildSeed(): Holiday[] {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const iso = (day: number) => {
    const d = new Date(y, m, day);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  return [
    // Company single-day
    { date: iso(1), Name: "Monthly Town Hall", color: COMPANY_COLOR, scope: "company" },
    // Company ranged
    { date: iso(14), date2: iso(17), Name: "Quarterly Offsite", color: COMPANY_COLOR, scope: "company" },
    // Personal ranged (purple) — approved for employee #42
    { date: iso(22), date2: iso(24), Name: "Sara — Approved Leave", color: PERSONAL_COLOR, scope: "personal", employeeId: "42" },
    // Personal single-day (purple)
    { date: iso(8), Name: "Sara — Half Day", color: PERSONAL_COLOR, scope: "personal", employeeId: "42" },
  ];
}

/* ========================================================================== */
/*  Map showcase holiday → calendar item (passthrough of extra keys)           */
/* ========================================================================== */

function toCalendarItem(h: Holiday): CalendarItem {
  return {
    date: h.date,
    date2: h.date2,
    color: h.color,
    // Extra keys passed through — calendar ignores them, showcase reads them.
    Name: h.Name,
    scope: h.scope,
    employeeId: h.employeeId,
  };
}

/* ========================================================================== */
/*  Add-sheet state                                                             */
/* ========================================================================== */

interface AddState {
  startDate: ISODate | null; // picked via the calendar Popover
  endDate: ISODate | null;   // picked via the calendar Popover (multi-day only)
}

/* ========================================================================== */
/*  Main showcase                                                               */
/* ========================================================================== */

export function CalendarShowcase() {
  const [holidays, setHolidays] = useState<Holiday[]>(buildSeed);
  const [isManager, setIsManager] = useState(true);

  // Detail sheet (date tap)
  const [inspectDate, setInspectDate] = useState<ISODate | null>(null);

  // Add sheet
  const [addState, setAddState] = useState<AddState | null>(null);

  // Dismissal-blocking refs (live in the parent so the BottomSheet's
  // onOpenChange can gate on them). AddSheet writes canSubmitRef each render;
  // the Cancel button sets cancelRef to let the close through even when the
  // form is incomplete.
  const canSubmitRef = useRef(false);
  const cancelRef = useRef(false);

  // --- Calendar data (memoised mapping) ---
  const calData = useMemo(() => holidays.map(toCalendarItem), [holidays]);

  // --- Find ALL holidays covering a date (overlaps included) ---
  const holidaysAt = useCallback(
    (iso: ISODate): Holiday[] => {
      return holidays.filter((h) => {
        const start = h.date <= (h.date2 ?? h.date) ? h.date : (h.date2 ?? h.date);
        const end = h.date2 ?? h.date;
        return iso >= start && iso <= end;
      });
    },
    [holidays],
  );

  // --- Calendar callbacks ---
  const handleDatePress = useCallback((iso: ISODate) => {
    setInspectDate(iso);
  }, []);

  const handleRangeChange = useCallback(
    (id: ISODate, newStart: ISODate, newEnd: ISODate) => {
      // `id` is the item's original start (= its `date`). Update it in place.
      setHolidays((prev) =>
        prev.map((h) =>
          h.date === id
            ? {
                ...h,
                date: newStart,
                date2: newStart === newEnd ? undefined : newEnd,
              }
            : h,
        ),
      );
    },
    [],
  );

  // --- Add / remove ---
  const openAdd = useCallback((seedDate?: ISODate) => {
    canSubmitRef.current = false;
    cancelRef.current = false;
    // Only seed the start date. End date stays null so the manager must
    // explicitly pick it when they enable multi-day.
    setAddState({
      startDate: seedDate ?? null,
      endDate: null,
    });
  }, []);

  const closeAdd = useCallback(() => {
    setAddState(null);
  }, []);

  // DatePickRow (inside AddSheet) → a date was tapped in its Popover.
  // Picking a start date does NOT touch the end date — the manager picks
  // the end separately (only relevant when multi-day is enabled).
  const setStartDate = useCallback((iso: ISODate) => {
    setAddState((prev) => (prev ? { ...prev, startDate: iso } : prev));
  }, []);

  const setEndDate = useCallback((iso: ISODate) => {
    setAddState((prev) => (prev ? { ...prev, endDate: iso } : prev));
  }, []);

  // Always allow the sheet to close. (Previously we rejected onOpenChange(false)
  // while the form was incomplete — but that left heroui-native's full-screen
  // Overlay mounted trapping all touches, freezing the app. The Cancel button
  // is the explicit close affordance; swipe-down also closes.)
  const handleAddOpenChange = useCallback(
    (open: boolean) => {
      if (!open) closeAdd();
    },
    [],
  );

  const submitAdd = useCallback(
    (draft: { name: string; start: ISODate; end: ISODate; scope: Scope; employeeId?: string }) => {
      setHolidays((prev) => [
        ...prev,
        {
          date: draft.start,
          date2: draft.start === draft.end ? undefined : draft.end,
          Name: draft.name.trim() || "Untitled holiday",
          color: draft.scope === "personal" ? PERSONAL_COLOR : COMPANY_COLOR,
          scope: draft.scope,
          employeeId: draft.employeeId,
        },
      ]);
      setAddState(null);
    },
    [],
  );

  const removeHoliday = useCallback((id: ISODate) => {
    setHolidays((prev) => prev.filter((h) => h.date !== id));
    setInspectDate(null);
  }, []);

  const inspectedHolidays = inspectDate ? holidaysAt(inspectDate) : [];

  return (
    <View
      style={styles.screen}
      // @ts-expect-error — className exists on View at runtime with uniwind
      className="bg-background flex-1"
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <Text
            style={styles.title}
            // @ts-expect-error — className exists on Text at runtime with uniwind
            className="text-foreground"
          >Company Yearly Timeline</Text>
          <Text
            style={styles.subtitle}
            // @ts-expect-error — className exists on Text at runtime with uniwind
            className="text-muted-foreground"
          >
            {isManager ? "Manager — build the year" : "Employee — read only"}
          </Text>
        </View>

        {/* Role toggle */}
        <View style={styles.roleRow}>
          <RoleButton
            label="Manager"
            active={isManager}
            onPress={() => setIsManager(true)}
          />
          <RoleButton
            label="Employee"
            active={!isManager}
            onPress={() => setIsManager(false)}
          />
        </View>

        {/* Calendar card */}
        <Card style={styles.calCard}>
          <Calendar
            data={calData}
            editable={isManager}
            onDatePress={handleDatePress}
            onRangeChange={handleRangeChange}
          />
        </Card>

        {/* Plus button (manager only) */}
        {isManager && (
          <Pressable
            style={styles.plusBtn}
            // @ts-expect-error — className exists on Pressable at runtime with uniwind
            className="bg-accent items-center"
            onPress={() => openAdd()}
            accessibilityRole="button"
            accessibilityLabel="Add holiday"
          >
            <Text
              style={styles.plusText}
              // @ts-expect-error — className exists on Text at runtime with uniwind
              className="text-accent-foreground"
            >＋ Add holiday</Text>
          </Pressable>
        )}

        {/* Legend */}
        <View style={styles.legend}>
          <LegendDot color={COMPANY_COLOR} label="Company holiday" />
          <LegendDot color={PERSONAL_COLOR} label="Personal holiday" />
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>

      {/* --- Detail sheet (date tap) --- */}
      <BottomSheet
        isOpen={inspectDate !== null}
        onOpenChange={(open) => { if (!open) setInspectDate(null); }}
      >
        <BottomSheet.Portal>
          <BottomSheet.Overlay />
          <BottomSheet.Content>
            {inspectDate !== null && (
              <DetailSheet
                date={inspectDate}
                holidays={inspectedHolidays}
                isManager={isManager}
                onAdd={() => { const d = inspectDate; setInspectDate(null); openAdd(d); }}
                onRemove={removeHoliday}
              />
            )}
          </BottomSheet.Content>
        </BottomSheet.Portal>
      </BottomSheet>

      {/* --- Add-holiday DETACHED sheet (manager only) --- */}
      {isManager && (
        <BottomSheet
          isOpen={addState !== null}
          onOpenChange={handleAddOpenChange}
        >
          <BottomSheet.Portal>
            <BottomSheet.Overlay />
            <BottomSheet.Content
              detached
              bottomInset={24 + 25} // +25: Expo Go detached sheet peeking offset
              className="mx-4"
              backgroundClassName="rounded-4xl"
              contentContainerClassName="pb-4 pt-0"
              handleIndicatorClassName="h-0"
            >
              {addState !== null && (
                <AddSheet
                  startDate={addState.startDate}
                  endDate={addState.endDate}
                  existingStarts={holidays.map((h) => h.date)}
                  canSubmitRef={canSubmitRef}
                  cancelRef={cancelRef}
                  onPickStart={setStartDate}
                  onPickEnd={setEndDate}
                  onCancel={closeAdd}
                  onSubmit={submitAdd}
                />
              )}
            </BottomSheet.Content>
          </BottomSheet.Portal>
        </BottomSheet>
      )}
    </View>
  );
}

/* ========================================================================== */
/*  Role toggle button                                                          */
/* ========================================================================== */

function RoleButton({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      // @ts-expect-error — className exists on Pressable at runtime with uniwind
      className={active ? "border border-accent bg-accent" : "border border-border bg-surface"}
      style={styles.roleBtn}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
    >
      <Text
        // @ts-expect-error — className exists on Text at runtime with uniwind
        className={active ? "text-accent-foreground" : "text-foreground"}
        style={styles.roleBtnText}
      >
        {label}
      </Text>
    </Pressable>
  );
}

/* ========================================================================== */
/*  Legend                                                                      */
/* ========================================================================== */

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendSwatch, { backgroundColor: color }]} />
      <Text
        style={styles.legendText}
        // @ts-expect-error — className exists on Text at runtime with uniwind
        className="text-muted-foreground"
      >{label}</Text>
    </View>
  );
}

/* ========================================================================== */
/*  Detail sheet — compact holiday chips (handles overlapping holidays)         */
/* ========================================================================== */

function DetailSheet({
  date,
  holidays,
  isManager,
  onAdd,
  onRemove,
}: {
  date: ISODate;
  holidays: Holiday[];
  isManager: boolean;
  onAdd: () => void;
  onRemove: (id: ISODate) => void;
}) {
  const count = holidays.length;
  return (
    <View style={styles.sheetBody}>
      <Text
        style={styles.sheetTitle}
        // @ts-expect-error — className exists on Text at runtime with uniwind
        className="text-foreground"
      >{fmtHuman(date)}</Text>
      <Text
        style={styles.sheetSub}
        // @ts-expect-error — className exists on Text at runtime with uniwind
        className="text-muted-foreground"
      >
        {count === 0
          ? "Work day — no holidays"
          : count === 1
            ? "1 holiday on this day"
            : `${count} holidays overlap on this day`}
      </Text>

      {/* Compact holiday chips — one row per holiday, NOT a full detail
          card per holiday. Each chip = color bar + name + one-line summary
          + (manager) remove button. */}
      {count > 0 && (
        <View style={styles.chipStack}>
          {holidays.map((h) => (
            <HolidayChip
              key={h.date}
              holiday={h}
              isManager={isManager}
              onRemove={() => onRemove(h.date)}
            />
          ))}
        </View>
      )}

      {isManager && (
        <View style={styles.sheetActions}>
          <Button onPress={onAdd} style={styles.primaryBtn}>
            {count === 0 ? "Add a holiday on this date" : "Add another holiday"}
          </Button>
        </View>
      )}
    </View>
  );
}

/* ========================================================================== */
/*  HolidayChip — compact 1-row card: color bar + name + summary + remove       */
/* ========================================================================== */

function HolidayChip({
  holiday,
  isManager,
  onRemove,
}: {
  holiday: Holiday;
  isManager: boolean;
  onRemove: () => void;
}) {
  // One-line summary: "Company · Jun 14 → Jun 17" or "Personal · Jun 14 · #42"
  const scopeLabel = holiday.scope === "personal" ? "Personal" : "Company";
  const range = holiday.date2
    ? `${fmtShort(holiday.date)} → ${fmtShort(holiday.date2)}`
    : fmtShort(holiday.date);
  const emp = holiday.employeeId ? ` · #${holiday.employeeId}` : "";
  const summary = `${scopeLabel} · ${range}${emp}`;

  return (
    <View
      style={styles.chip}
      // @ts-expect-error — className exists on View at runtime with uniwind
      className="border border-border bg-surface"
    >
      <View style={[styles.chipBar, { backgroundColor: holiday.color }]} />
      <View style={styles.chipBody}>
        <Text
          style={styles.chipName}
          // @ts-expect-error — className exists on Text at runtime with uniwind
          className="text-foreground"
          numberOfLines={1}
        >
          {holiday.Name}
        </Text>
        <Text
          style={styles.chipSummary}
          // @ts-expect-error — className exists on Text at runtime with uniwind
          className="text-muted-foreground"
          numberOfLines={1}
        >
          {summary}
        </Text>
      </View>
      {isManager && (
        <Pressable
          onPress={onRemove}
          hitSlop={8}
          style={styles.chipRemove}
          // @ts-expect-error — className exists on Pressable at runtime with uniwind
          className="bg-surface-secondary"
          accessibilityRole="button"
          accessibilityLabel={`Remove ${holiday.Name}`}
        >
          <Text
            style={styles.chipRemoveText}
            // @ts-expect-error — className exists on Text at runtime with uniwind
            className="text-danger"
          >×</Text>
        </Pressable>
      )}
    </View>
  );
}

/* ========================================================================== */
/*  Add sheet — name + scope + multi-day Switch + date-pick rows + Submit/Cancel */
/* ========================================================================== */

function AddSheet({
  startDate,
  endDate,
  existingStarts,
  canSubmitRef,
  cancelRef,
  onPickStart,
  onPickEnd,
  onCancel,
  onSubmit,
}: {
  startDate: ISODate | null;
  endDate: ISODate | null;
  existingStarts: readonly ISODate[];
  /** Parent-owned. Written every render so the parent's onOpenChange can gate. */
  canSubmitRef: React.MutableRefObject<boolean>;
  /** Parent-owned. Set true by Cancel to let the close through. */
  cancelRef: React.MutableRefObject<boolean>;
  onPickStart: (iso: ISODate) => void;
  onPickEnd: (iso: ISODate) => void;
  onCancel: () => void;
  onSubmit: (draft: {
    name: string;
    start: ISODate;
    end: ISODate;
    scope: Scope;
    employeeId?: string;
  }) => void;
}) {
  const [name, setName] = useState("");
  const [multi, setMulti] = useState(false);
  const [scope, setScope] = useState<Scope>("company");
  const [employeeId, setEmployeeId] = useState("");

  // Cancel: set the parent's cancelRef so the gated onOpenChange lets the
  // close through, then trigger the close by clearing parent state.
  const handleCancel = useCallback(() => {
    cancelRef.current = true;
    onCancel();
  }, [onCancel, cancelRef]);

  // Dates come from the parent (picked via the calendar popup) — no local
  // OTP state, no string parsing, no keyboard.
  const startIso = startDate;
  const endIso = endDate;

  const startValid = !!startIso;
  const endValid = !multi || !!endIso;
  const rangeValid = !multi || (endIso !== null && endIso >= (startIso ?? ""));
  const nameValid = name.trim().length > 0;
  const noClash = startIso !== null && !existingStarts.includes(startIso);

  const canSubmit = nameValid && startValid && endValid && rangeValid && noClash;

  // Publish canSubmit to the parent every render (read only in onOpenChange,
  // which fires after commit — safe "latest-value ref" pattern).
  canSubmitRef.current = canSubmit;

  const handleSubmit = useCallback(() => {
    if (!canSubmit || !startIso) return;
    const end = multi && endIso ? endIso : startIso;
    onSubmit({
      name,
      start: startIso,
      end,
      scope,
      employeeId: scope === "personal" ? employeeId.trim() || undefined : undefined,
    });
  }, [canSubmit, startIso, multi, endIso, onSubmit, name, scope, employeeId]);

  return (
    <View style={styles.sheetBody}>
      <Text
        style={styles.sheetTitle}
        // @ts-expect-error — className exists on Text at runtime with uniwind
        className="text-foreground"
      >Add holiday</Text>

      {/* Name */}
      <View style={styles.fieldBlock}>
        <Label style={styles.fieldLabel} className="text-muted-foreground">Holiday name</Label>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="e.g. Summer break"
          // @ts-expect-error — className exists on TextInput at runtime with uniwind
          className="border border-border bg-surface text-foreground placeholder:text-muted-foreground"
          style={styles.textInput}
        />
      </View>

      {/* Scope */}
      <View style={styles.fieldBlock}>
        <Label style={styles.fieldLabel} className="text-muted-foreground">Scope</Label>
        <View style={styles.scopeRow}>
          <RoleButton
            label="Company"
            active={scope === "company"}
            onPress={() => setScope("company")}
          />
          <RoleButton
            label="Personal"
            active={scope === "personal"}
            onPress={() => setScope("personal")}
          />
        </View>
        {scope === "personal" && (
          <TextInput
            value={employeeId}
            onChangeText={setEmployeeId}
            placeholder="Employee ID"
            // @ts-expect-error — className exists on TextInput at runtime with uniwind
            className="border border-border bg-surface text-foreground placeholder:text-muted-foreground"
            style={[styles.textInput, { marginTop: 8 }]}
            inputMode="numeric"
          />
        )}
      </View>

      {/* Multi-day toggle */}
      <View style={styles.toggleRow}>
        <Label style={styles.fieldLabel} className="text-muted-foreground">Multiple days / long holiday</Label>
        <Switch isSelected={multi} onSelectedChange={setMulti} />
      </View>

      {/* Start date — tap to open the calendar Popover */}
      <View style={styles.fieldBlock}>
        <Label style={styles.fieldLabel} className="text-muted-foreground">
          {multi ? "Start date" : "Date"}
        </Label>
        <DatePickRow
          iso={startIso}
          placeholder="Tap to pick a date"
          onPick={onPickStart}
        />
      </View>

      {/* End date (multi-day only) — tap to open the calendar Popover */}
      {multi && (
        <View style={styles.fieldBlock}>
          <Label style={styles.fieldLabel} className="text-muted-foreground">End date</Label>
          <DatePickRow
            iso={endIso}
            placeholder="Tap to pick a date"
            onPick={onPickEnd}
          />
        </View>
      )}

      {/* Validation hint */}
      {!noClash && startValid && (
        <Text
          style={styles.hint}
          // @ts-expect-error — className exists on Text at runtime with uniwind
          className="text-danger"
        >A holiday starting on this date already exists.</Text>
      )}
      {multi && startValid && endValid && !rangeValid && (
        <Text
          style={styles.hint}
          // @ts-expect-error — className exists on Text at runtime with uniwind
          className="text-danger"
        >End date must be on or after the start date.</Text>
      )}

      {/* Actions: Submit + Cancel side by side */}
      <View style={styles.sheetActions}>
        <Button
          variant="bordered"
          onPress={handleCancel}
          style={styles.cancelBtn}
        >
          Cancel
        </Button>
        <Button
          isDisabled={!canSubmit}
          onPress={handleSubmit}
          style={styles.primaryBtn}
        >
          Submit
        </Button>
      </View>
    </View>
  );
}

/* ========================================================================== */
/*  DatePickRow — trigger button that opens a Calendar in a Popover              */
/* ========================================================================== */

function DatePickRow({
  iso,
  placeholder,
  onPick,
}: {
  iso: ISODate | null;
  placeholder: string;
  onPick: (iso: ISODate) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  // When a date is tapped inside the Popover's Calendar, forward it to the
  // parent and close the Popover.
  const handleDatePress = useCallback(
    (picked: ISODate) => {
      onPick(picked);
      setIsOpen(false);
    },
    [onPick],
  );

  return (
    <Popover isOpen={isOpen} onOpenChange={setIsOpen}>
      <Popover.Trigger asChild>
        <Pressable
          // @ts-expect-error — className exists on Pressable at runtime with uniwind
          className="border border-border bg-surface"
          style={({ pressed }: { pressed: boolean }) => [
            styles.datePickRow,
            pressed && styles.datePickRowPressed,
          ]}
        >
          <Text
            // @ts-expect-error — className exists on Text at runtime with uniwind
            className={iso ? "text-foreground" : "text-muted-foreground"}
            style={styles.datePickValue}
            numberOfLines={1}
          >
            {iso ? fmtHuman(iso) : placeholder}
          </Text>
          <Text
            // @ts-expect-error — className exists on Text at runtime with uniwind
            className="text-muted-foreground"
            style={styles.datePickChevron}
          >›</Text>
        </Pressable>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Overlay />
        <Popover.Content
          presentation="popover"
          placement="top"
          width={320}
          className="rounded-2xl p-3 bg-overlay border border-border"
        >
          {/* Clean calendar instance — NO holiday data. This is a picker,
              not a view of existing holidays. */}
          <Calendar
            editable={false}
            onDatePress={handleDatePress}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover>
  );
}

/* ========================================================================== */
/*  Styles                                                                      */
/* ========================================================================== */

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingTop: 24,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: 13,
    marginTop: 4,
  },
  roleRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  roleBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  roleBtnText: {
    fontSize: 14,
    fontWeight: "600",
  },
  calCard: {
    padding: 12,
    borderRadius: 16,
  },
  plusBtn: {
    marginTop: 16,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  plusText: {
    fontSize: 15,
    fontWeight: "600",
  },
  legend: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    marginTop: 16,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendSwatch: {
    width: 12,
    height: 12,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 12,
  },

  // --- Sheet body ---
  sheetBody: {
    padding: 20,
    paddingBottom: 28,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  sheetSub: {
    fontSize: 13,
    marginTop: 4,
    marginBottom: 16,
  },
  // --- Holiday chips (detail sheet, overlapping holidays) ---
  chipStack: {
    gap: 8,
    marginTop: 4,
  },
  chip: {
    flexDirection: "row",
    alignItems: "stretch",
    borderRadius: 12,
    overflow: "hidden",
  },
  chipBar: {
    width: 4,
  },
  chipBody: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  chipName: {
    fontSize: 14,
    fontWeight: "600",
  },
  chipSummary: {
    fontSize: 12,
    marginTop: 2,
  },
  chipRemove: {
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  chipRemoveText: {
    fontSize: 20,
    fontWeight: "700",
    lineHeight: 22,
  },

  // --- Fields ---
  fieldBlock: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 8,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  scopeRow: {
    flexDirection: "row",
    gap: 8,
  },
  textInput: {
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  // --- Date-pick row (replaces InputOTP) ---
  datePickRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  // Translucent neutral tint — reads as "pressed" on both light & dark surfaces.
  datePickRowPressed: {
    backgroundColor: "rgba(120, 120, 127, 0.18)",
  },
  datePickValue: {
    fontSize: 14,
    fontWeight: "500",
    flex: 1,
  },
  datePickChevron: {
    fontSize: 20,
    fontWeight: "600",
    marginLeft: 8,
  },
  hint: {
    fontSize: 12,
    marginBottom: 12,
  },

  // --- Actions ---
  sheetActions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 20,
  },
  primaryBtn: {
    flex: 1,
  },
  cancelBtn: {
    flex: 1,
  },
});

export default CalendarShowcase;
