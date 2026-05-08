import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import {
  RootStackParamList,
  Task,
  TaskStatus,
  STATUS_LABELS,
  STATUS_COLORS,
} from "../types";
import { getTaskById, updateTask, deleteTask } from "../storage/taskStorage";
import { StatusBadge } from "../components/StatusBadge";
import { Colors, FontSize, Radius, Shadow, Spacing } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "TaskDetail">;

const TRANSITION_STATUSES: TaskStatus[] = [
  "in_progress",
  "completed",
  "cancelled",
];

const formatFull = (iso: string): string => {
  try {
    return new Date(iso).toLocaleString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
};

export const TaskDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const { taskId } = route.params;

  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        setLoading(true);
        const found = await getTaskById(taskId);
        if (active) {
          setTask(found);
          setLoading(false);
        }
      })();
      return () => {
        active = false;
      };
    }, [taskId]),
  );

  const handleStatusChange = async (status: TaskStatus) => {
    if (!task || saving) return;
    try {
      setSaving(true);
      const updated = await updateTask(task.id, { status });
      if (updated) setTask(updated);
    } catch {
      Alert.alert("Error", "Failed to update status.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!task) return;
    Alert.alert(
      "Delete Task",
      `Delete "${task.title}"? This action cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteTask(task.id);
              navigation.goBack();
            } catch {
              Alert.alert("Error", "Failed to delete the task.");
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!task) {
    return (
      <View style={styles.centered}>
        <Text style={styles.notFoundText}>Task not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.card}>
        <StatusBadge status={task.status} />
        <Text style={styles.title}>{task.title}</Text>
        {task.description ? (
          <Text style={styles.description}>{task.description}</Text>
        ) : (
          <Text style={styles.noDescription}>No description provided.</Text>
        )}
      </View>

      <View style={styles.card}>
        <DetailRow label="Due Date" value={formatFull(task.dateTime)} />
        {task.address ? (
          <DetailRow label="Address" value={task.address} />
        ) : null}
        <DetailRow label="Created" value={formatFull(task.createdAt)} />
      </View>

      <Text style={styles.sectionTitle}>Update Status</Text>
      <View style={styles.statusGrid}>
        {TRANSITION_STATUSES.map((s) => {
          const { bg, text } = STATUS_COLORS[s];
          const isActive = task.status === s;
          return (
            <TouchableOpacity
              key={s}
              style={[
                styles.statusChip,
                {
                  backgroundColor: isActive ? bg : Colors.surface,
                  borderColor: isActive ? text : Colors.border,
                },
              ]}
              onPress={() => handleStatusChange(s)}
              disabled={saving || isActive}
              activeOpacity={0.7}
            >
              {saving && isActive ? (
                <ActivityIndicator size="small" color={text} />
              ) : (
                <Text
                  style={[
                    styles.statusChipText,
                    { color: isActive ? text : Colors.textSecondary },
                  ]}
                >
                  {isActive ? "✓ " : ""}
                  {STATUS_LABELS[s]}
                </Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity
        style={styles.deleteButton}
        onPress={handleDelete}
        activeOpacity={0.8}
      >
        <Text style={styles.deleteButtonText}>Delete Task</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const DetailRow: React.FC<{ label: string; value: string }> = ({
  label,
  value,
}) => (
  <View style={rowStyles.row}>
    <View style={rowStyles.body}>
      <Text style={rowStyles.label}>{label}</Text>
      <Text style={rowStyles.value}>{value}</Text>
    </View>
  </View>
);

const rowStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  body: {
    flex: 1,
  },
  label: {
    fontSize: FontSize.xs,
    fontWeight: "700",
    color: Colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  value: {
    fontSize: FontSize.md,
    color: Colors.text,
    lineHeight: 22,
  },
});

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  notFoundText: { fontSize: FontSize.lg, color: Colors.textSecondary },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadow.card,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: "800",
    color: Colors.text,
    marginTop: Spacing.sm,
    lineHeight: 30,
  },
  description: {
    marginTop: Spacing.sm,
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  noDescription: {
    marginTop: Spacing.sm,
    fontSize: FontSize.md,
    color: Colors.textDisabled,
    fontStyle: "italic",
  },
  sectionTitle: {
    fontSize: FontSize.sm,
    fontWeight: "700",
    color: Colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: Spacing.sm,
    marginLeft: Spacing.xs,
  },
  statusGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  statusChip: {
    flex: 1,
    minWidth: 130,
    paddingVertical: Spacing.sm + 2,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    alignItems: "center",
    ...Shadow.card,
  },
  statusChipText: {
    fontSize: FontSize.sm,
    fontWeight: "700",
  },
  deleteButton: {
    backgroundColor: Colors.dangerLight,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: Colors.danger,
  },
  deleteButtonText: {
    fontSize: FontSize.md,
    fontWeight: "700",
    color: Colors.danger,
  },
});
