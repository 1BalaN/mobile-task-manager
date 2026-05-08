import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TaskStatus, STATUS_LABELS, STATUS_COLORS } from '../types';
import { FontSize, Radius, Spacing } from '../theme';

interface Props {
  status: TaskStatus;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<Props> = ({ status, size = 'md' }) => {
  const { bg, text } = STATUS_COLORS[status];
  const isSmall = size === 'sm';

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: bg },
        isSmall && styles.badgeSm,
      ]}
    >
      <Text style={[styles.label, { color: text }, isSmall && styles.labelSm]}>
        {STATUS_LABELS[status]}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
  },
  badgeSm: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  label: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  labelSm: {
    fontSize: FontSize.xs,
  },
});
