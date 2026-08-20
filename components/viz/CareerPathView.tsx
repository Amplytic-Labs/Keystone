/**
 * CareerPathView Component
 * 
 * A vertical career ladder/progression visualization for Keystone HRMS.
 * Displays career nodes along a timeline with status indicators and animations.
 * 
 * @example
 * ```tsx
 * const careerNodes = [
 *   { id: '1', title: 'Junior Developer', level: 1, status: 'completed', date: '2021-01' },
 *   { id: '2', title: 'Mid-Level Developer', level: 2, status: 'completed', date: '2022-06' },
 *   { id: '3', title: 'Senior Developer', level: 3, status: 'current', date: '2024-01' },
 *   { id: '4', title: 'Tech Lead', level: 4, status: 'upcoming' },
 *   { id: '5', title: 'Engineering Manager', level: 5, status: 'locked' },
 * ];
 * 
 * <CareerPathView
 *   nodes={careerNodes}
 *   currentNodeId="3"
 *   showDates
 *   onNodePress={(node) => console.log(node)}
 * />
 * ```
 */

import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
  Text,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import Svg, {
  Circle,
  Line,
  Rect,
  Defs,
  LinearGradient,
} from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withRepeat,
  withSequence,
  Easing,
  interpolateColor,
  runOnJS,
} from 'react-native-reanimated';

// ============================================================================
// Theme Colors (Keystone HRMS)
// ============================================================================
const colors = {
  primary: '#FF5A1F',
  secondary: '#3B82F6',
  success: '#22C55E',
  warning: '#F59E0B',
  danger: '#EF4444',
  purple: '#8B5CF6',
  cyan: '#06B6D4',
  background: '#F4F2EC',
  card: '#EBE8E0',
  text: '#0E0F0C',
  mutedText: '#8A8A82',
  border: '#E3E0D7',
};

// ============================================================================
// Types
// ============================================================================

export type CareerNodeStatus = 'completed' | 'current' | 'upcoming' | 'locked';

export interface CareerNode {
  /** Unique identifier for the node */
  id: string;
  /** Title of this career stage */
  title: string;
  /** Level in the hierarchy (for ordering) */
  level: number;
  /** Current status of this node */
  status: CareerNodeStatus;
  /** Date achieved or target (optional) */
  date?: string;
  /** Description shown when expanded (optional) */
  description?: string;
}

export interface CareerPathViewProps {
  /** Array of career path nodes */
  nodes: CareerNode[];
  /** ID of the current node (overrides status if set) */
  currentNodeId?: string;
  /** Show dates next to nodes */
  showDates?: boolean;
  /** Show descriptions by default */
  showDescriptions?: boolean;
  /** Compact mode - smaller nodes */
  compact?: boolean;
  /** Callback when a node is pressed */
  onNodePress?: (node: CareerNode) => void;
  /** Additional container styles */
  style?: ViewStyle;
}

// ============================================================================
// Constants
// ============================================================================

const STATUS_COLORS: Record<CareerNodeStatus, string> = {
  completed: colors.success,
  current: colors.primary,
  upcoming: colors.mutedText,
  locked: colors.border,
};

const NODE_SIZE = 44;
const NODE_SIZE_COMPACT = 32;
const LINE_WIDTH = 3;

// ============================================================================
// Sub-components
// ============================================================================

/** Status icon based on node status */
interface StatusIconProps {
  status: CareerNodeStatus;
  size: number;
}

const StatusIcon: React.FC<StatusIconProps> = ({ status, size }) => {
  const iconSize = size * 0.5;

  switch (status) {
    case 'completed':
      return (
        <Svg width={iconSize} height={iconSize} viewBox="0 0 24 24">
          <Path
            d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"
            fill="#FFFFFF"
          />
        </Svg>
      );
    case 'current':
      return (
        <Svg width={iconSize} height={iconSize} viewBox="0 0 24 24">
          <Circle cx="12" cy="12" r="3" fill="#FFFFFF" />
        </Svg>
      );
    case 'upcoming':
      return null; // Empty circle
    case 'locked':
      return (
        <Svg width={iconSize * 0.85} height={iconSize * 0.85} viewBox="0 0 24 24">
          <Path
            d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zM9 8V6c0-1.66 1.34-3 3-3s3 1.34 3 3v2H9z"
            fill={colors.mutedText}
          />
        </Svg>
      );
    default:
      return null;
  }
};

/** Simple SVG Path component */
const Path = (props: any) => {
  const { d, fill, stroke, strokeWidth } = props;
  return (
    <Svg {...props}>
      {/* eslint-disable-next-line react/no-unknown-property */}
      <path d={d} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
    </Svg>
  );
};

/** Individual career node */
interface CareerNodeItemProps {
  node: CareerNode;
  index: number;
  isLast: boolean;
  isCurrentNode: boolean;
  nodeSize: number;
  showDate: boolean;
  showDescription: boolean;
  expanded: boolean;
  animationDelay: number;
  onPress: () => void;
}

const CareerNodeItem: React.FC<CareerNodeItemProps> = React.memo(({
  node,
  index,
  isLast,
  isCurrentNode,
  nodeSize,
  showDate,
  showDescription,
  expanded,
  animationDelay,
  onPress,
}) => {
  const fadeAnim = useSharedValue(0);
  const slideAnim = useSharedValue(20);
  const scaleAnim = useSharedValue(0.8);
  
  // Pulse animation for current node
  const pulseAnim = useSharedValue(1);

  useEffect(() => {
    // Entrance animation
    fadeAnim.value = withDelay(
      animationDelay,
      withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) })
    );
    slideAnim.value = withDelay(
      animationDelay,
      withTiming(0, { duration: 500, easing: Easing.out(Easing.cubic) })
    );
    scaleAnim.value = withDelay(
      animationDelay,
      withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) })
    );

    // Pulse for current node
    if (isCurrentNode) {
      pulseAnim.value = withDelay(
        animationDelay + 500,
        withRepeat(
          withSequence(
            withTiming(1.08, { duration: 800 }),
            withTiming(1, { duration: 800 })
          ),
          -1,
          true
        )
      );
    }
  }, [animationDelay, isCurrentNode]);

  const animatedContainerStyle = useAnimatedStyle(() => ({
    opacity: fadeAnim.value,
    transform: [
      { translateY: slideAnim.value },
      { scale: scaleAnim.value },
    ],
  }));

  const animatedNodeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseAnim.value }],
  }));

  const animatedDescStyle = useAnimatedStyle(() => ({
    opacity: expanded ? 1 : 0,
    height: expanded ? undefined : 0,
  }));

  const statusColor = STATUS_COLORS[node.status];
  const isCompleted = node.status === 'completed';
  const isLocked = node.status === 'locked';

  // Determine line color to next node
  const getLineColor = (): string => {
    if (isCompleted || isCurrentNode) {
      return colors.success;
    }
    return colors.border;
  };

  return (
    <View style={styles.nodeRow}>
      {/* Left side: Node and connecting line */}
      <View style={styles.nodeColumn}>
        {/* Connecting line to previous node */}
        {!isLast && (
          <View style={[styles.connectorLine, { height: nodeSize + 20 }]}>
            <Svg width={LINE_WIDTH} height="100%">
              <Line
                x1={LINE_WIDTH / 2}
                y1={0}
                x2={LINE_WIDTH / 2}
                y2="100%"
                stroke={getLineColor()}
                strokeWidth={LINE_WIDTH}
                strokeLinecap="round"
              />
            </Svg>
          </View>
        )}

        {/* Node circle */}
        <TouchableOpacity
          onPress={onPress}
          activeOpacity={0.7}
          disabled={isLocked}
          style={[
            styles.nodeTouchable,
            { width: nodeSize, height: nodeSize },
          ]}
        >
          <Animated.View
            style={[
              styles.nodeCircle,
              {
                width: nodeSize,
                height: nodeSize,
                borderRadius: nodeSize / 2,
                backgroundColor: isCompleted || isCurrentNode ? statusColor : 'transparent',
                borderColor: statusColor,
                borderWidth: isCompleted || isCurrentNode ? 0 : 2.5,
              },
              animatedContainerStyle,
              isCurrentNode && animatedNodeStyle,
            ]}
          >
            {/* Glow effect for current node */}
            {isCurrentNode && (
              <View
                style={[
                  styles.currentGlow,
                  {
                    width: nodeSize + 16,
                    height: nodeSize + 16,
                    borderRadius: (nodeSize + 16) / 2,
                    backgroundColor: statusColor,
                  },
                ]}
              />
            )}

            <StatusIcon status={node.status} size={nodeSize} />
          </Animated.View>

          {/* Level badge */}
          <View
            style={[
              styles.levelBadge,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.levelText, { color: colors.mutedText }]}>
              L{node.level}
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Right side: Content card */}
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.7}
        disabled={isLocked}
        style={[styles.contentCard, { opacity: isLocked ? 0.6 : 1 }]}
      >
        <Animated.View style={[animatedContainerStyle, styles.contentInner]}>
          <View style={styles.contentHeader}>
            <Text
              style={[
                styles.nodeTitle,
                {
                  color: isLocked ? colors.mutedText : colors.text,
                  fontWeight: isCurrentNode ? '700' : '600',
                },
                isCurrentNode && { color: colors.primary },
              ]}
              numberOfLines={2}
            >
              {node.title}
            </Text>
            
            {isCurrentNode && (
              <View style={styles.currentBadge}>
                <Text style={styles.currentBadgeText}>Current</Text>
              </View>
            )}
          </View>

          {showDate && node.date && (
            <Text style={styles.nodeDate}>{node.date}</Text>
          )}

          {/* Expandable description */}
          {(showDescription || expanded) && node.description && (
            <Animated.View style={[styles.descriptionContainer, animatedDescStyle]}>
              <Text style={styles.descriptionText} numberOfLines={expanded ? undefined : 2}>
                {node.description}
              </Text>
            </Animated.View>
          )}

          {/* Locked indicator */}
          {isLocked && (
            <View style={styles.lockedIndicator}>
              <Text style={styles.lockedText}>🔒 Complete prerequisites to unlock</Text>
            </View>
          )}
        </Animated.View>
      </TouchableOpacity>
    </View>
  );
});

CareerNodeItem.displayName = 'CareerNodeItem';

// ============================================================================
// Main Component
// ============================================================================

/**
 * CareerPathView - Vertical career progression timeline
 * 
 * @param props - Component properties
 * @returns React component
 */
export const CareerPathView: React.FC<CareerPathViewProps> = ({
  nodes,
  currentNodeId,
  showDates = true,
  showDescriptions = false,
  compact = false,
  onNodePress,
  style,
}) => {
  const [expandedNodeId, setExpandedNodeId] = useState<string | null>(null);

  // Sort nodes by level
  const sortedNodes = useMemo(() => {
    return [...nodes].sort((a, b) => a.level - b.level);
  }, [nodes]);

  // Determine which node is "current" based on props or status
  const getIsCurrent = useCallback((node: CareerNode): boolean => {
    if (currentNodeId) {
      return node.id === currentNodeId;
    }
    return node.status === 'current';
  }, [currentNodeId]);

  // Handle node press
  const handleNodePress = useCallback((node: CareerNode) => {
    if (onNodePress) {
      onNodePress(node);
    }
    
    // Toggle expansion
    setExpandedNodeId(prev => prev === node.id ? null : node.id);
  }, [onNodePress]);

  const nodeSize = compact ? NODE_SIZE_COMPACT : NODE_SIZE;

  return (
    <ScrollView
      style={[styles.container, style]}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {sortedNodes.map((node, index) => {
        const isLast = index === sortedNodes.length - 1;
        const isCurrentNode = getIsCurrent(node);
        const isExpanded = expandedNodeId === node.id;

        return (
          <CareerNodeItem
            key={`career-node-${node.id}`}
            node={node}
            index={index}
            isLast={isLast}
            isCurrentNode={isCurrentNode}
            nodeSize={nodeSize}
            showDate={showDates}
            showDescription={showDescriptions}
            expanded={isExpanded}
            animationDelay={index * 120}
            onPress={() => handleNodePress(node)}
          />
        );
      })}
    </ScrollView>
  );
};

// ============================================================================
// Styles
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  nodeRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  nodeColumn: {
    alignItems: 'center',
    marginRight: 16,
  },
  connectorLine: {
    position: 'absolute',
    top: NODE_SIZE,
    zIndex: 0,
  },
  nodeTouchable: {
    zIndex: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeCircle: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  currentGlow: {
    position: 'absolute',
    opacity: 0.25,
    zIndex: -1,
  },
  levelBadge: {
    position: 'absolute',
    bottom: -8,
    backgroundColor: colors.card,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    zIndex: 11,
  },
  levelText: {
    fontSize: 9,
    fontWeight: '700',
  },
  contentCard: {
    flex: 1,
    paddingBottom: 4,
  },
  contentInner: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: NODE_SIZE - 8,
  },
  contentHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  nodeTitle: {
    fontSize: 15,
    flex: 1,
    lineHeight: 20,
  },
  nodeDate: {
    fontSize: 12,
    color: colors.mutedText,
    marginTop: 6,
    fontWeight: '500',
  },
  descriptionContainer: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    overflow: 'hidden',
  },
  descriptionText: {
    fontSize: 13,
    color: colors.mutedText,
    lineHeight: 18,
  },
  lockedIndicator: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  lockedText: {
    fontSize: 12,
    color: colors.mutedText,
    fontStyle: 'italic',
  },
  currentBadge: {
    backgroundColor: `${colors.primary}15`,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: `${colors.primary}30`,
  },
  currentBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});

// ============================================================================
// Exports
// ============================================================================

export default CareerPathView;

/**
 * @example Usage Example:
 * 
 * import CareerPathView from './components/viz/CareerPathView';
 * 
 * const engineeringPath = [
 *   {
 *     id: '1',
 *     title: 'Junior Software Engineer',
 *     level: 1,
 *     status: 'completed' as const,
 *     date: 'Jan 2021',
 *     description: 'Entry-level position focusing on learning codebase and best practices.',
 *   },
 *   {
 *     id: '2',
 *     title: 'Software Engineer II',
 *     level: 2,
 *     status: 'completed' as const,
 *     date: 'Jun 2022',
 *     description: 'Mid-level role with independent project ownership.',
 *   },
 *   {
 *     id: '3',
 *     title: 'Senior Software Engineer',
 *     level: 3,
 *     status: 'current' as const,
 *     date: 'Mar 2024',
 *     description: 'Senior contributor mentoring juniors and leading technical initiatives.',
 *   },
 *   {
 *     id: '4',
 *     title: 'Staff Engineer',
 *     level: 4,
 *     status: 'upcoming' as const,
 *     description: 'Technical leadership across multiple teams.',
 *   },
 *   {
 *     id: '5',
 *     title: 'Principal Engineer',
 *     level: 5,
 *     status: 'locked' as const,
 *   },
 * ];
 * 
 * <CareerPathView
 *   nodes={engineeringPath}
 *   currentNodeId="3"
 *   showDates
 *   showDescriptions
 *   onNodePress={(node) => navigation.navigate('CareerDetail', { nodeId: node.id })}
 * />
 * 
 * // Compact mode for side panels
 * <CareerPathView
 *   nodes={engineeringPath}
 *   compact
 *   showDates={false}
 * />
 */
