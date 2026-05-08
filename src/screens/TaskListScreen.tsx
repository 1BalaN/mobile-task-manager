import React, { useCallback, useMemo, useState } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Alert,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { RootStackParamList, SortOption, SORT_LABELS, Task } from "../types";
import { useTasks } from "../hooks/useTasks";
import { TaskCard } from "../components/TaskCard";
import { EmptyState } from "../components/EmptyState";
import { Colors, FontSize, Radius, Spacing } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "TaskList">;

const SORT_OPTIONS: SortOption[] = ["created_desc", "created_asc", "status"];

export const TaskListScreen: React.FC<Props> = ({ navigation }) => {
  const { loading, error, removeTask, getSorted } = useTasks();
  const [sortBy, setSortBy] = useState<SortOption>("created_desc");

  const sortedTasks = useMemo(() => getSorted(sortBy), [getSorted, sortBy]);

  const handleDelete = useCallback(
    (id: string) => {
      removeTask(id).catch(() =>
        Alert.alert("Error", "Failed to delete the task."),
      );
    },
    [removeTask],
  );

  const renderTask = useCallback(
    ({ item }: { item: Task }) => (
      <TaskCard
        task={item}
        onPress={() => navigation.navigate("TaskDetail", { taskId: item.id })}
        onDelete={() => handleDelete(item.id)}
      />
    ),
    [handleDelete, navigation],
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.sortBar}>
        <Text style={styles.sortLabel}>Sort by:</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sortChips}
        >
          {SORT_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt}
              style={[styles.chip, sortBy === opt && styles.chipActive]}
              onPress={() => setSortBy(opt)}
            >
              <Text
                style={[
                  styles.chipText,
                  sortBy === opt && styles.chipTextActive,
                ]}
              >
                {SORT_LABELS[opt]}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <Text style={styles.countText}>
        {sortedTasks.length} {sortedTasks.length === 1 ? "task" : "tasks"}
      </Text>

      <FlatList
        data={sortedTasks}
        keyExtractor={(item) => item.id}
        renderItem={renderTask}
        contentContainerStyle={
          sortedTasks.length === 0 ? styles.emptyContainer : styles.list
        }
        ListEmptyComponent={<EmptyState />}
        showsVerticalScrollIndicator={false}
        initialNumToRender={8}
        windowSize={8}
        maxToRenderPerBatch={8}
        removeClippedSubviews
      />
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  errorText: {
    fontSize: FontSize.md,
    color: Colors.danger,
  },
  sortBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  sortLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  sortChips: {
    flexDirection: "row",
    gap: Spacing.xs,
  },
  chip: {
    paddingHorizontal: Spacing.sm + 4,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  chipTextActive: {
    color: "#FFFFFF",
  },
  countText: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xs,
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  list: {
    paddingBottom: Spacing.xl,
  },
  emptyContainer: {
    flex: 1,
  },
});
