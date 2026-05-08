import React, { memo, useCallback } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { Task } from "../types";
import { StatusBadge } from "./StatusBadge";
import { Colors, FontSize, Radius, Shadow, Spacing } from "../theme";

interface Props {
  task: Task;
  onPress: () => void;
  onDelete: () => void;
}

const formatDateTime = (iso: string): string => {
  try {
    const date = new Date(iso);
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
};

const TaskCardComponent: React.FC<Props> = ({ task, onPress, onDelete }) => {
  const handleDelete = useCallback(() => {
    Alert.alert(
      "Delete Task",
      `Are you sure you want to delete "${task.title}"?`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: onDelete },
      ],
    );
  }, [onDelete, task.title]);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View
        style={[
          styles.accent,
          { backgroundColor: getAccentColor(task.status) },
        ]}
      />

      <View style={styles.body}>
        <View style={styles.topRow}>
          <Text style={styles.title} numberOfLines={2}>
            {task.title}
          </Text>
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={handleDelete}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={styles.deleteIcon}>✕</Text>
          </TouchableOpacity>
        </View>

        {task.description ? (
          <Text style={styles.description} numberOfLines={2}>
            {task.description}
          </Text>
        ) : null}

        <View style={styles.metaRow}>
          <Text style={styles.metaText}>
            Due: {formatDateTime(task.dateTime)}
          </Text>
        </View>
        {task.address ? (
          <Text style={styles.metaText} numberOfLines={1}>
            Address: {task.address}
          </Text>
        ) : null}

        <View style={styles.badgeRow}>
          <StatusBadge status={task.status} size="sm" />
        </View>
      </View>
    </TouchableOpacity>
  );
};

export const TaskCard = memo(TaskCardComponent);

const getAccentColor = (status: Task["status"]): string => {
  const map: Record<Task["status"], string> = {
    pending: Colors.warning,
    in_progress: Colors.primary,
    completed: Colors.success,
    cancelled: Colors.danger,
  };
  return map[status];
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    marginHorizontal: Spacing.md,
    marginVertical: Spacing.xs,
    overflow: "hidden",
    ...Shadow.card,
  },
  accent: {
    width: 4,
  },
  body: {
    flex: 1,
    padding: Spacing.md,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: Spacing.sm,
  },
  title: {
    flex: 1,
    fontSize: FontSize.md,
    fontWeight: "700",
    color: Colors.text,
    lineHeight: 22,
  },
  deleteBtn: {
    width: 28,
    height: 28,
    borderRadius: Radius.full,
    backgroundColor: Colors.dangerLight,
    alignItems: "center",
    justifyContent: "center",
  },
  deleteIcon: {
    fontSize: 11,
    color: Colors.danger,
    fontWeight: "700",
  },
  description: {
    marginTop: Spacing.xs,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  metaRow: {
    marginTop: Spacing.sm,
  },
  metaText: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  badgeRow: {
    marginTop: Spacing.sm,
  },
});
