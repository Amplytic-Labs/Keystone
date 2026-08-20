/**
 * Scheduling Components - Keystone HRMS
 * 
 * This module exports all scheduling-related components for the Keystone HRMS application.
 * Each component uses the global theme from lib/theme.js.
 * 
 * @example
 * ```tsx
 * // Import individual components
 * import TimelineView from './components/scheduling/TimelineView';
 * import ShiftTimeline from './components/scheduling/ShiftTimeline';
 * import MonthCalendar from './components/scheduling/MonthCalendar';
 * 
 * Or use barrel imports
 * import { TimelineView, ShiftTimeline, MonthCalendar } from './components/scheduling';
 * 
 * Import types
 * import type { TimelineEvent, TimelineViewProps } from './components/scheduling';
 * import type { ShiftBlock, ShiftTimelineProps } from './components/scheduling';
 * import type { CalendarDay, MonthCalendarProps, DayStatus } from './components/scheduling';
 * ```
 */

// Component exports
export { default as TimelineView } from './TimelineView';
export { default as ShiftTimeline } from './ShiftTimeline';
export { default as MonthCalendar } from './MonthCalendar';

// Re-export named components (for flexibility)
export { TimelineView as TimelineViewNamed } from './TimelineView';
export { ShiftTimeline as ShiftTimelineNamed } from './ShiftTimeline';
export { MonthCalendar as MonthCalendarNamed } from './MonthCalendar';

// Type exports - TimelineView
export type {
  TimelineEvent,
  TimelineEventType,
  TimelineEventStatus,
  TimelineViewProps,
} from './TimelineView';

// Type exports - ShiftTimeline
export type {
  ShiftBlock,
  ShiftTimelineProps,
} from './ShiftTimeline';

// Type exports - MonthCalendar
export type {
  CalendarDay,
  DayStatus,
  StartOfWeek,
  MonthCalendarProps,
} from './MonthCalendar';
