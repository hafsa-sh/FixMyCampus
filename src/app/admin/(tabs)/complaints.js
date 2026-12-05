import { useState } from "react";

import {
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { SafeAreaView } from "react-native-safe-area-context";

import ComplaintCard from "../../../components/ComplaintCard";
import { COLORS } from "../../../constants/colors";
import { complaints } from "../../../data/complaints";

const statuses = [
  "All",
  "Pending",
  "In Progress",
  "Resolved",
];

export default function ManageComplaints() {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] =
    useState("All");

  const filteredComplaints = complaints.filter(
    (item) => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        item.id.toLowerCase().includes(query) ||
        item.title.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.building.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query);

      const matchesStatus =
        selectedStatus === "All" ||
        item.status === selectedStatus;

      return matchesSearch && matchesStatus;
    }
  );

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "left", "right"]}
    >
      {/* Header */}

      <View style={styles.header}>
        <Text style={styles.title}>
          Manage Complaints
        </Text>

        <Text style={styles.subtitle}>
          Review and manage all campus issues.
        </Text>
      </View>

      <View style={styles.content}>

        {/* Search Bar */}

        <View style={styles.searchBox}>
          <SymbolView
            name={{
              ios: "magnifyingglass",
              android: "search",
              web: "search",
            }}
            size={22}
            tintColor={COLORS.muted}
          />

          <TextInput
            style={styles.searchInput}
            placeholder="Search complaints..."
            placeholderTextColor={COLORS.muted}
            value={search}
            onChangeText={setSearch}
          />

          {search.length > 0 && (
            <Pressable
              onPress={() => setSearch("")}
            >
              <SymbolView
                name={{
                  ios: "xmark.circle",
                  android: "cancel",
                  web: "cancel",
                }}
                size={22}
                tintColor={COLORS.muted}
              />
            </Pressable>
          )}
        </View>

        {/* Status Filters */}

        <View style={styles.filters}>
          {statuses.map((status) => (
            <Pressable
              key={status}
              style={[
                styles.filterButton,
                selectedStatus === status &&
                  styles.activeFilter,
              ]}
              onPress={() =>
                setSelectedStatus(status)
              }
            >
              <Text
                style={[
                  styles.filterText,
                  selectedStatus === status &&
                    styles.activeFilterText,
                ]}
              >
                {status}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Result Count */}

        <View style={styles.sectionHeader}>
          <Text style={styles.heading}>
            {selectedStatus === "All"
              ? "All Complaints"
              : `${selectedStatus} Complaints`}
          </Text>

          <Text style={styles.resultCount}>
            {filteredComplaints.length}{" "}
            {filteredComplaints.length === 1
              ? "complaint"
              : "complaints"}
          </Text>
        </View>

        {/* Complaints List */}

        <FlatList
          data={filteredComplaints}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <ComplaintCard
              complaint={item}
              onPress={() =>
                router.push(
                  `/admin/complaint/${item.id}`
                )
              }
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <SymbolView
                name={{
                  ios: "tray",
                  android: "inbox",
                  web: "inbox",
                }}
                size={45}
                tintColor={COLORS.muted}
              />

              <Text style={styles.emptyTitle}>
                No Complaints Found
              </Text>

              <Text style={styles.emptyText}>
                Try changing your search or
                selected status.
              </Text>

              <Pressable
                style={styles.resetButton}
                onPress={() => {
                  setSearch("");
                  setSelectedStatus("All");
                }}
              >
                <Text style={styles.resetText}>
                  Clear Filters
                </Text>
              </Pressable>
            </View>
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.dark,
  },

  header: {
    backgroundColor: COLORS.dark,
    padding: 20,
    gap: 8,
  },

  title: {
    color: COLORS.white,
    fontSize: 27,
    fontWeight: "bold",
  },

  subtitle: {
    color: "#CBD5E1",
    fontSize: 14,
  },

  content: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 16,
    gap: 14,
  },

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    gap: 10,
    minHeight: 50,
  },

  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
    paddingVertical: 12,
  },

  filters: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  filterButton: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
  },

  activeFilter: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },

  filterText: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: "600",
  },

  activeFilterText: {
    color: COLORS.white,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },

  heading: {
    flex: 1,
    color: COLORS.primary,
    fontSize: 18,
    fontWeight: "bold",
  },

  resultCount: {
    color: COLORS.muted,
    fontSize: 12,
  },

  listContent: {
    paddingBottom: 10,
  },

  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 25,
    alignItems: "center",
    gap: 12,
    marginTop: 10,
  },

  emptyTitle: {
    color: COLORS.primary,
    fontSize: 18,
    fontWeight: "bold",
  },

  emptyText: {
    color: COLORS.muted,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
  },

  resetButton: {
    backgroundColor: COLORS.secondary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 5,
  },

  resetText: {
    color: COLORS.white,
    fontWeight: "600",
    fontSize: 14,
  },
});