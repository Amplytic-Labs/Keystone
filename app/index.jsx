import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useTheme } from '@/lib/theme-context';
import ThemeToggle from '@/components/ThemeToggle';

// Chart Components
import CircularProgressRing from '@/components/charts/CircularProgressRing';
import DonutChart from '@/components/charts/DonutChart';
import LineChart from '@/components/charts/LineChart';
import BarChart from '@/components/charts/BarChart';
import ProgressRing from '@/components/charts/ProgressRing';

// UI Components
import GoalCard from '@/components/ui/GoalCard';
import RiskScoreCard from '@/components/ui/RiskScoreCard';
import CheckInButton from '@/components/ui/CheckInButton';
import ChallengeTracker from '@/components/ui/ChallengeTracker';

// Data Visualization Components
import HorizontalBarChart from '@/components/viz/HorizontalBarChart';
import DiversitySegment from '@/components/viz/DiversitySegment';
import SalaryRangeSlider from '@/components/viz/SalaryRangeSlider';
import CareerPathView from '@/components/viz/CareerPathView';

// Scheduling Components
import TimelineView from '@/components/scheduling/TimelineView';
import ShiftTimeline from '@/components/scheduling/ShiftTimeline';
import MonthCalendar from '@/components/scheduling/MonthCalendar';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

/**
 * KEYSTONE HRMS — COMPONENT SHOWCASE INDEX
 * ─────────────────────────────────────────
 * Displays ALL 16 custom components with the new
 * Warm Cream / Orange theme. Use ThemeToggle to
 * preview Light & Dark modes.
 */

// Sample data generators for demos
const generateChartData = () => [
  { label: 'Jan', value: 65 },
  { label: 'Feb', value: 78 },
  { label: 'Mar', value: 52 },
  { label: 'Apr', value: 88 },
  { label: 'May', value: 95 },
  { label: 'Jun', value: 72 },
];

const generateDonutData = () => [
  { label: 'Engineering', value: 35, color: '#FF5A1F' },
  { label: 'Design', value: 20, color: '#3B82F6' },
  { label: 'Marketing', value: 18, color: '#22C55E' },
  { label: 'Sales', value: 15, color: '#F59E0B' },
  { label: 'HR', value: 12, color: '#8B5CF6' },
];

const generateTimelineEvents = () => [
  {
    id: '1',
    title: 'Team Standup',
    subtitle: 'Daily sync meeting',
    time: '09:00 AM',
    type: 'meeting',
    status: 'completed',
  },
  {
    id: '2',
    title: 'Q4 Planning',
    subtitle: 'Strategic roadmap review',
    time: '11:00 AM',
    type: 'milestone',
    status: 'ongoing',
  },
  {
    id: '3',
    title: 'Code Review',
    subtitle: 'PR #234 approval needed',
    time: '02:00 PM',
    type: 'task',
    status: 'upcoming',
  },
  {
    id: '4',
    title: 'System Alert',
    subtitle: 'CPU usage above 90%',
    time: '03:30 PM',
    type: 'alert',
    status: 'upcoming',
  },
];

const generateShifts = () => [
  {
    id: '1',
    employeeName: 'Sarah K.',
    startTime: '09:00',
    endTime: '17:00',
    role: 'Frontend Dev',
    color: '#FF5A1F',
  },
  {
    id: '2',
    employeeName: 'Mike R.',
    startTime: '10:00',
    endTime: '18:00',
    role: 'Backend Dev',
    color: '#3B82F6',
  },
  {
    id: '3',
    employeeName: 'Anna L.',
    startTime: '08:00',
    endTime: '16:00',
    role: 'Designer',
    color: '#22C55E',
    isBreak: true,
    startTime: '12:00',
    endTime: '13:00',
  },
];

const generateCareerNodes = () => [
  {
    id: '1',
    title: 'Junior Developer',
    level: 1,
    status: 'completed' as const,
    date: 'Jan 2022',
    description: 'Started career journey',
  },
  {
    id: '2',
    title: 'Mid-Level Developer',
    level: 2,
    status: 'completed' as const,
    date: 'Jun 2023',
    description: 'Promoted after stellar performance',
  },
  {
    id: '3',
    title: 'Senior Developer',
    level: 3,
    status: 'current' as const,
    date: 'Present',
    description: 'Leading frontend initiatives',
  },
  {
    id: '4',
    title: 'Tech Lead',
    level: 4,
    status: 'upcoming' as const,
    description: 'Next career milestone',
  },
  {
    id: '5',
    title: 'Engineering Manager',
    level: 5,
    status: 'locked' as const,
  },
];

const generateDiversityData = () => [
  { label: 'Female', value: 42, color: '#FF5A1F' },
  { label: 'Male', value: 45, color: '#3B82F6' },
  { label: 'Non-Binary', value: 5, color: '#22C55E' },
  { label: 'Prefer not to say', value: 8, color: '#8B5CF6' },
];

// Section Header Component
const SectionHeader = ({ title, isDark }) => (
  <View style={styles.sectionHeader}>
    <Text style={[styles.sectionTitle, { color: isDark ? '#FAF8F5' : '#0E0F0C' }]}>
      {title}
    </Text>
    <View style={[styles.sectionLine, { backgroundColor: isDark ? '#3D3A35' : '#E3E0D7' }]} />
  </View>
);

// Color Swatch Component
const ColorSwatch = ({ colors, isDark }) => (
  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.colorSwatchContainer}>
    {Object.entries(colors).map(([name, color]) => (
      <View key={name} style={styles.swatchItem}>
        <View style={[styles.swatchCircle, { backgroundColor: color }]} />
        <Text style={[styles.swatchLabel, { color: isDark ? '#9A9890' : '#8A8A82' }]}>
          {name}
        </Text>
        <Text style={[styles.swatchHex, { color: isDark ? '#6D6A62' : '#A8A69E' }]}>
          {color}
        </Text>
      </View>
    ))}
  </ScrollView>
);

export default function IndexScreen() {
  const { isDark, theme } = useTheme();
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [salaryRange, setSalaryRange] = useState({ low: 45000, high: 85000 });

  // Theme-aware colors
  const colors = {
    background: isDark ? '#1A1915' : '#F4F2EC',
    card: isDark ? '#252420' : '#EBE8E0',
    text: isDark ? '#FAF8F5' : '#0E0F0C',
    mutedText: isDark ? '#9A9890' : '#8A8A82',
    border: isDark ? '#3D3A35' : '#E3E0D7',
    primary: isDark ? '#FF6B35' : '#FF5A1F',
  };

  const themeColors = {
    primary: colors.primary,
    success: '#22C55E',
    warning: '#F59E0B',
    danger: '#EF4444',
    info: '#3B82F6',
    purple: '#8B5CF6',
    background: colors.background,
    card: colors.card,
    text: colors.text,
    mutedText: colors.mutedText,
    border: colors.border,
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>
            Keystone HRMS
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedText }]}>
            Component Showcase • New Theme Preview
          </Text>
        </View>
        <ThemeToggle size="lg" />
      </View>

      {/* Current Theme Indicator */}
      <View style={[styles.themeBadge, { 
        backgroundColor: isDark ? '#252420' : '#EBE8E0',
        borderColor: colors.border 
      }]}>
        <View style={[styles.dot, { backgroundColor: colors.primary }]} />
        <Text style={[styles.themeText, { color: colors.text }]}>
          {theme.toUpperCase()} MODE
        </Text>
        <Text style={[styles.themeSubtext, { color: colors.mutedText }]}>
          Warm Cream / Orange Palette
        </Text>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ═══════════════════════════════════════════════════════════════
         * THEME COLOR PALETTE
         * ═══════════════════════════════════════════════════════════════ */}
        <SectionHeader title="🎨 Theme Colors" isDark={isDark} />
        <ColorSwatch colors={themeColors} isDark={isDark} />

        {/* ═══════════════════════════════════════════════════════════════
         * CHART COMPONENTS (5)
         * ═══════════════════════════════════════════════════════════════ */}
        <SectionHeader title="📊 Chart Components" isDark={isDark} />

        {/* Circular Progress Ring + Progress Ring Row */}
        <View style={styles.row}>
          <View style={[styles.componentCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.componentLabel, { color: colors.mutedText }]}>CircularProgressRing</Text>
            <CircularProgressRing
              progress={75}
              size={120}
              strokeWidth={12}
              color={colors.primary}
              showLabel={true}
              labelText="Attendance"
            />
          </View>

          <View style={[styles.componentCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.componentLabel, { color: colors.mutedText }]}>ProgressRing</Text>
            <ProgressRing
              progress={88}
              size={120}
              thickness={14}
              color="#22C55E"
              animated={true}
            />
          </View>
        </View>

        {/* Donut Chart */}
        <View style={[styles.componentCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.componentLabel, { color: colors.mutedText }]}>DonutChart - Department Distribution</Text>
          <DonutChart
            data={generateDonutData()}
            size={220}
            innerRadius={0.65}
            showCenterLabel={true}
            centerText="156"
          />
        </View>

        {/* Line Chart */}
        <View style={[styles.componentCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.componentLabel, { color: colors.mutedText }]}>LineChart - Trend Analysis</Text>
          <LineChart
            data={[30, 45, 38, 52, 48, 65, 72, 68, 80, 85, 78, 90]}
            labels={['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']}
            width={SCREEN_WIDTH - 64}
            height={200}
            color={colors.primary}
            showArea={true}
            showGrid={true}
            showDots={true}
            lineWidth={3}
          />
        </View>

        {/* Bar Chart */}
        <View style={[styles.componentCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.componentLabel, { color: colors.mutedText }]}>BarChart - Monthly Performance</Text>
          <BarChart
            data={generateChartData()}
            width={SCREEN_WIDTH - 64}
            height={200}
            barWidth={36}
            spacing={16}
            showValues={true}
            animated={true}
          />
        </View>

        {/* ═══════════════════════════════════════════════════════════════
         * UI COMPONENTS (4)
         * ═══════════════════════════════════════════════════════════════ */}
        <SectionHeader title="🎯 UI Components" isDark={isDark} />

        {/* Goal Card */}
        <View style={[styles.componentCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.componentLabel, { color: colors.mutedText }]}>GoalCard - OKR Tracking</Text>
          <GoalCard
            title="Improve Employee Retention"
            description="Reduce voluntary turnover by 15% through engagement initiatives"
            progress={68}
            status="on-track"
            keyResults={[
              { title: 'Launch mentorship program', progress: 100, owner: 'HR Team' },
              { title: 'Conduct stay interviews', progress: 75, owner: 'Managers' },
              { title: 'Review compensation bands', progress: 40, owner: 'Leadership' },
            ]}
            dueDate="Dec 31, 2024"
          />
        </View>

        {/* Risk Score Card */}
        <View style={[styles.componentCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.componentLabel, { color: colors.mutedText }]}>RiskScoreCard - At-Risk Indicator</Text>
          <RiskScoreCard
            name="John Smith"
            role="Senior Developer"
            department="Engineering"
            riskScore={72}
            riskFactors={['High workload', 'No promotion in 2yrs', 'Low engagement score']}
            trend="up"
          />
        </View>

        {/* Check In Button + Challenge Tracker Row */}
        <View style={styles.row}>
          <View style={[styles.componentCard, styles.flexCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.componentLabel, { color: colors.mutedText }]}>CheckInButton</Text>
            <View style={{ alignItems: 'center', paddingVertical: 16 }}>
              <CheckInButton
                isCheckedIn={isCheckedIn}
                checkInTime={isCheckedIn ? "09:02 AM" : undefined}
                totalHours={isCheckedIn ? "4h 32m" : undefined}
                onToggle={() => setIsCheckedIn(!isCheckedIn)}
              />
            </View>
          </View>
        </View>

        {/* Challenge Tracker */}
        <View style={[styles.componentCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.componentLabel, { color: colors.mutedText }]}>ChallengeTracker - Wellness Goals</Text>
          <ChallengeTracker
            title="Daily Steps Challenge"
            icon="👟"
            current={8432}
            target={10000}
            unit="steps"
            progress={84}
            color="#22C55E"
            badge="gold"
            participants={47}
          />
          <View style={{ height: 12 }} />
          <ChallengeTracker
            title="Hydration Goal"
            icon="💧"
            current={6}
            target={8}
            unit="glasses"
            progress={75}
            color="#3B82F6"
          />
        </View>

        {/* ═══════════════════════════════════════════════════════════════
         * DATA VISUALIZATION COMPONENTS (4)
         * ═══════════════════════════════════════════════════════════════ */}
        <SectionHeader title="📈 Data Visualization" isDark={isDark} />

        {/* Horizontal Bar Chart */}
        <View style={[styles.componentCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.componentLabel, { color: colors.mutedText }]}>HorizontalBarChart - Department Engagement</Text>
          <HorizontalBarChart
            data={[
              { label: 'Engineering', value: 92 },
              { label: 'Design', value: 87 },
              { label: 'Marketing', value: 78 },
              { label: 'Sales', value: 71 },
              { label: 'HR', value: 95 },
            ]}
            width={SCREEN_WIDTH - 64}
            height={200}
            barHeight={28}
            spacing={12}
            showValues={true}
            animated={true}
          />
        </View>

        {/* Diversity Segment */}
        <View style={[styles.componentCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.componentLabel, { color: colors.mutedText }]}>DiversitySegment - Demographics</Text>
          <DiversitySegment
            segments={generateDiversityData()}
            width={SCREEN_WIDTH - 64}
            height={50}
            showLabels={false}
            showLegend={true}
            rounded={true}
          />
        </View>

        {/* Salary Range Slider */}
        <View style={[styles.componentCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.componentLabel, { color: colors.mutedText }]}>SalaryRangeSlider - Pay Band Config</Text>
          <SalaryRangeSlider
            min={30000}
            max={150000}
            step={5000}
            lowValue={salaryRange.low}
            highValue={salaryRange.high}
            onValueChange={(low, high) => setSalaryRange({ low, high })}
            currency="$"
            showLabels={true}
            trackHeight={8}
          />
          <Text style={[styles.sliderValue, { color: colors.mutedText }]}>
            Selected Range: ${salaryRange.low.toLocaleString()} - ${salaryRange.high.toLocaleString()}
          </Text>
        </View>

        {/* Career Path View */}
        <View style={[styles.componentCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.componentLabel, { color: colors.mutedText }]}>CareerPathView - Progression Ladder</Text>
          <CareerPathView
            nodes={generateCareerNodes()}
            currentNodeId="3"
            showDates={true}
            showDescriptions={true}
            compact={false}
          />
        </View>

        {/* ═══════════════════════════════════════════════════════════════
         * SCHEDULING COMPONENTS (3)
         * ═══════════════════════════════════════════════════════════════ */}
        <SectionHeader title="📅 Scheduling Components" isDark={isDark} />

        {/* Timeline View */}
        <View style={[styles.componentCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.componentLabel, { color: colors.mutedText }]}>TimelineView - Event Feed</Text>
          <TimelineView
            events={generateTimelineEvents()}
            compact={true}
            showTime={true}
          />
        </View>

        {/* Shift Timeline */}
        <View style={[styles.componentCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.componentLabel, { color: colors.mutedText }]}>ShiftTimeline - Schedule View</Text>
          <ShiftTimeline
            shifts={generateShifts()}
            startTime="08:00"
            endTime="19:00"
            hourHeight={60}
            showCurrentTime={true}
            showBreaks={true}
          />
        </View>

        {/* Month Calendar */}
        <View style={[styles.componentCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.componentLabel, { color: colors.mutedText }]}>MonthCalendar - Attendance Tracker</Text>
          <MonthCalendar
            year={new Date().getFullYear()}
            month={new Date().getMonth()}
            startOfWeek="monday"
            showWeekNumbers={false}
          />
        </View>

        {/* Footer */}
        <View style={[styles.footer, { borderTopColor: colors.border }]}>
          <Text style={[styles.footerText, { color: colors.mutedText }]}>
            Keystone HRMS • 16 Custom Components • New Theme Active
          </Text>
          <Text style={[styles.footerSubtext, { color: colors.mutedText }]}>
            Toggle theme above to preview Dark Mode
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
    fontWeight: '400',
  },
  themeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  themeText: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.8,
  },
  themeSubtext: {
    fontSize: 12,
    marginLeft: 'auto',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  sectionHeader: {
    marginBottom: 16,
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  sectionLine: {
    height: 2,
    borderRadius: 1,
    width: 60,
    marginTop: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  componentCard: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    alignItems: 'center',
    minHeight: 160,
  },
  flexCard: {
    minWidth: SCREEN_WIDTH - 40,
  },
  componentLabel: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  colorSwatchContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  swatchItem: {
    alignItems: 'center',
    marginRight: 16,
  },
  swatchCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginBottom: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  swatchLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 2,
  },
  swatchHex: {
    fontSize: 9,
    fontFamily: 'monospace',
  },
  sliderValue: {
    textAlign: 'center',
    marginTop: 12,
    fontSize: 13,
  },
  footer: {
    paddingTop: 24,
    marginTop: 32,
    borderTopWidth: 1,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  footerSubtext: {
    fontSize: 12,
  },
});
