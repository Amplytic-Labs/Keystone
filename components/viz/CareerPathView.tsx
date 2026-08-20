import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { View, StyleSheet, ViewStyle, Text, ScrollView, TouchableOpacity } from 'react-native';
import Svg, { Circle, Line, Rect, Defs, LinearGradient, Path } from 'react-native-svg';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withDelay, withRepeat, withSequence, Easing, runOnJS } from 'react-native-reanimated';
import { useTheme } from '../../lib/theme';

export type CareerNodeStatus = 'completed' | 'current' | 'upcoming' | 'locked';

export interface CareerNode { id: string; title: string; level: number; status: CareerNodeStatus; date?: string; description?: string; }

export interface CareerPathViewProps { nodes: CareerNode[]; currentNodeId?: string; showDates?: boolean; showDescriptions?: boolean; compact?: boolean; onNodePress?: (node: CareerNode) => void; style?: ViewStyle; }

const NODE_SIZE = 44, NODE_SIZE_COMPACT = 32, LINE_WIDTH = 3;

const StatusIcon: React.FC<{ status: CareerNodeStatus; size: number }> = ({ status, size }) => {
  const iconSize = size * 0.5;
  switch (status) {
    case 'completed': return (<Svg width={iconSize} height={iconSize} viewBox="0 0 24 24"><Path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" fill="#FFFFFF" /></Svg>);
    case 'current': return (<Svg width={iconSize} height={iconSize} viewBox="0 0 24 24"><Circle cx="12" cy="12" r="3" fill="#FFFFFF" /></Svg>);
    case 'upcoming': return null;
    case 'locked': return (<Svg width={iconSize * 0.85} height={iconSize * 0.85} viewBox="0 0 24 24"><Path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-2 .9-2 2-2zM9 8V6c0-1.66 1.34-3 3-3s3 1.34 3 3v2H9z" fill="transparent" /></Svg>);
    default: return null;
  }
};

const CareerNodeItem: React.FC<{
  node: CareerNode; index: number; isLast: boolean; isCurrentNode: boolean; nodeSize: number; showDate: boolean; showDescription: boolean; expanded: boolean; animationDelay: number; onPress: () => void;
}> = React.memo(({ node, index, isLast, isCurrentNode, nodeSize, showDate, showDescription, expanded, animationDelay, onPress }) => {
  const { colors: theme } = useTheme();
  const fadeAnim = useSharedValue(0), slideAnim = useSharedValue(20), scaleAnim = useSharedValue(0.8), pulseAnim = useSharedValue(1);

  const STATUS_COLORS = { completed: theme.success, current: theme.primary, upcoming: theme.mutedForeground, locked: theme.border };

  useEffect(() => {
    fadeAnim.value = withDelay(animationDelay, withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) }));
    slideAnim.value = withDelay(animationDelay, withTiming(0, { duration: 500, easing: Easing.out(Easing.cubic) }));
    scaleAnim.value = withDelay(animationDelay, withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) }));
    if (isCurrentNode) pulseAnim.value = withDelay(animationDelay + 500, withRepeat(withSequence(withTiming(1.08, { duration: 800 }), withTiming(1, { duration: 800 })), -1, true));
  }, [animationDelay, isCurrentNode]);

  const animatedContainerStyle = useAnimatedStyle(() => ({ opacity: fadeAnim.value, transform: [{ translateY: slideAnim.value }, { scale: scaleAnim.value }] }));
  const animatedNodeStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulseAnim.value }] }));
  const animatedDescStyle = useAnimatedStyle(() => ({ opacity: expanded ? 1 : 0, height: expanded ? undefined : 0 }));

  const statusColor = STATUS_COLORS[node.status], isCompleted = node.status === 'completed', isLocked = node.status === 'locked';
  const getLineColor = (): string => (isCompleted || isCurrentNode) ? theme.success : theme.border;

  return (
    <View style={styles.nodeRow}>
      <View style={styles.nodeColumn}>
        {!isLast && (<View style={[styles.connectorLine, { height: nodeSize + 20 }]}><Svg width={LINE_WIDTH} height="100%"><Line x1={LINE_WIDTH / 2} y1={0} x2={LINE_WIDTH / 2} y2="100%" stroke={getLineColor()} strokeWidth={LINE_WIDTH} strokeLinecap="round" /></Svg></View>)}
        <TouchableOpacity onPress={onPress} activeOpacity={0.7} disabled={isLocked} style={[styles.nodeTouchable, { width: nodeSize, height: nodeSize }]}>
          <Animated.View style={[styles.nodeCircle, { width: nodeSize, height: nodeSize, borderRadius: nodeSize / 2, backgroundColor: isCompleted || isCurrentNode ? statusColor : 'transparent', borderColor: statusColor, borderWidth: isCompleted || isCurrentNode ? 0 : 2.5 }, animatedContainerStyle, isCurrentNode && animatedNodeStyle]}>
            {isCurrentNode && (<View style={[styles.currentGlow, { width: nodeSize + 16, height: nodeSize + 16, borderRadius: (nodeSize + 16) / 2, backgroundColor: statusColor }]} />)}
            <StatusIcon status={node.status} size={nodeSize} />
          </Animated.View>
          <View style={[styles.levelBadge, { backgroundColor: theme.card, borderColor: theme.border }]}><Text style={[styles.levelText, { color: theme.mutedForeground }]}>L{node.level}</Text></View>
        </TouchableOpacity>
      </View>
      <TouchableOpacity onPress={onPress} activeOpacity={0.7} disabled={isLocked} style={[styles.contentCard, { opacity: isLocked ? 0.6 : 1 }]}>
        <Animated.View style={[animatedContainerStyle, styles.contentInner]}>
          <View style={styles.contentHeader}>
            <Text style={[styles.nodeTitle, { color: isLocked ? theme.mutedForeground : theme.foreground, fontWeight: isCurrentNode ? '700' : '600' }, isCurrentNode && { color: theme.primary }]} numberOfLines={2}>{node.title}</Text>
            {isCurrentNode && <View style={styles.currentBadge}><Text style={styles.currentBadgeText}>Current</Text></View>}
          </View>
          {showDate && node.date && <Text style={[styles.nodeDate, { color: theme.mutedForeground }]}>{node.date}</Text>}
          {(showDescription || expanded) && node.description && (<Animated.View style={[styles.descriptionContainer, animatedDescStyle]}><Text style={[styles.descriptionText, { color: theme.mutedForeground }]} numberOfLines={expanded ? undefined : 2}>{node.description}</Text></Animated.View>)}
          {isLocked && (<View style={[styles.lockedIndicator, { borderTopColor: theme.border }]}><Text style={[styles.lockedText, { color: theme.mutedForeground }]}>🔒 Complete prerequisites to unlock</Text></View>)}
        </Animated.View>
      </TouchableOpacity>
    </View>
  );
});
CareerNodeItem.displayName = 'CareerNodeItem';

export const CareerPathView: React.FC<CareerPathViewProps> = ({
  nodes, currentNodeId, showDates = true, showDescriptions = false, compact = false, onNodePress, style,
}) => {
  const { colors: theme } = useTheme();
  const [expandedNodeId, setExpandedNodeId] = useState<string | null>(null);
  const sortedNodes = useMemo(() => [...nodes].sort((a, b) => a.level - b.level), [nodes]);
  const getIsCurrent = useCallback((node: CareerNode): boolean => currentNodeId ? node.id === currentNodeId : node.status === 'current', [currentNodeId]);
  const handleNodePress = useCallback((node: CareerNode) => { if (onNodePress) onNodePress(node); setExpandedNodeId(prev => prev === node.id ? null : node.id); }, [onNodePress]);
  const nodeSize = compact ? NODE_SIZE_COMPACT : NODE_SIZE;

  return (
    <ScrollView style={[styles.container, style]} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {sortedNodes.map((node, index) => {
        const isLast = index === sortedNodes.length - 1, isCurrentNode = getIsCurrent(node), isExpanded = expandedNodeId === node.id;
        return (<CareerNodeItem key={`career-node-${node.id}`} node={node} index={index} isLast={isLast} isCurrentNode={isCurrentNode} nodeSize={nodeSize} showDate={showDates} showDescription={showDescriptions} expanded={isExpanded} animationDelay={index * 120} onPress={() => handleNodePress(node)} />);
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingVertical: 8, paddingHorizontal: 4 },
  nodeRow: { flexDirection: 'row', marginBottom: 8 },
  nodeColumn: { alignItems: 'center', marginRight: 16 },
  connectorLine: { position: 'absolute', top: NODE_SIZE, zIndex: 0 },
  nodeTouchable: { zIndex: 10, alignItems: 'center', justifyContent: 'center' },
  nodeCircle: { alignItems: 'center', justifyContent: 'center', zIndex: 10, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4 },
  currentGlow: { position: 'absolute', opacity: 0.25, zIndex: -1 },
  levelBadge: { position: 'absolute', bottom: -8, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2, borderWidth: 1, zIndex: 11 },
  levelText: { fontSize: 9, fontWeight: '700' },
  contentCard: { flex: 1, paddingBottom: 4 },
  contentInner: { backgroundColor: 'transparent', borderRadius: 12, padding: 14, borderWidth: 1, minHeight: NODE_SIZE - 8 },
  contentHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
  nodeTitle: { fontSize: 15, flex: 1, lineHeight: 20 },
  nodeDate: { fontSize: 12, marginTop: 6, fontWeight: '500' },
  descriptionContainer: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, overflow: 'hidden' },
  descriptionText: { fontSize: 13, lineHeight: 18 },
  lockedIndicator: { marginTop: 8, paddingTop: 8, overflow: 'hidden' },
  lockedText: { fontSize: 12, fontStyle: 'italic' },
  currentBadge: { backgroundColor: 'transparent', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, borderWidth: 1, borderColor: 'transparent' },
  currentBadgeText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
});

export default CareerPathView;
