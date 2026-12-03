import { useMemo, useState } from "react"
import { Text, View, FlatList, StyleSheet, Pressable, ActivityIndicator } from "react-native";
import { Link, useRouter } from "expo-router";
import { useApplicationsContext } from "@/app/context/ApplicationsContext";
import { Status, STATUSES, STATUS_COLORS } from "@/app/types/application";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeScreen() {
  const { applications, loading } = useApplicationsContext();
  const [filter, setFilter] = useState<Status | "All">("All");
  const router = useRouter();

  const filtered = useMemo(() => {
    const list =
      filter === "All"
        ? applications
        : applications.filter((a: { status: Status }) => a.status === filter);
    return [...list].sort((a, b) => (a.dateApplied < b.dateApplied ? 1 : -1));
  }, [applications, filter]);

  const counts = useMemo(() => {
    const c: Record<Status | "All", number> = {
      All: applications.length,
      Applied: 0,
      Interview: 0,
      Offer: 0,
      Rejected: 0,
    };
    applications.forEach((a: { status: Status }) => {
      c[a.status as Status]++;
    });
    return c;
  }, [applications]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      {/* Summary */}
      <View style={styles.summary}>
        <Text style={styles.summaryTitle}>Summary</Text>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryItem}>Total: {counts.All}</Text>
          {STATUSES.map((s) => (
            <Text key={s} style={[styles.summaryItem, { color: STATUS_COLORS[s] }]}>
              {s}: {counts[s]}
            </Text>
          ))}
        </View>
      </View>

      {/* Filters */}
      <View style={styles.filters}>
        {(["All", ...STATUSES] as const).map((s) => (
          <Pressable
            key={s}
            onPress={() => setFilter(s)}
            style={[
              styles.filterBtn,
              filter === s && styles.filterBtnActive,
              s !== "All" && { borderColor: STATUS_COLORS[s as Status] },
            ]}
          >
            <Text
              style={[
                styles.filterText,
                filter === s && styles.filterTextActive,
                s !== "All" && filter === s && { color: STATUS_COLORS[s as Status] },
              ]}
            >
              {s}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* List */}
      {filtered.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.empty}>
            {filter === "All"
              ? "No applications yet. Tap + to add one."
              : `No ${filter} applications.`}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Pressable
              style={styles.card}
              onPress={() => router.push({ pathname: "/form", params: { id: item.id } })}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.company}>{item.company}</Text>
                <View
                  style={[
                    styles.badge,
                    { backgroundColor: STATUS_COLORS[item.status] },
                  ]}
                >
                  <Text style={styles.badgeText}>{item.status}</Text>
                </View>
              </View>
              <Text style={styles.title}>{item.jobTitle}</Text>
              <Text style={styles.meta}>
                {item.location} · Applied {item.dateApplied}
              </Text>
            </Pressable>
          )}
        />
      )}

      {/* Add button */}
      <Link href="/form" asChild>
        <Pressable style={styles.fab}>
          <Text style={styles.fabText}>+</Text>
        </Pressable>
      </Link>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  empty: { fontSize: 16, color: "#64748B", textAlign: "center" },
  summary: {
    backgroundColor: "#fff",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  summaryTitle: { fontSize: 14, fontWeight: "600", color: "#64748B", marginBottom: 8 },
  summaryRow: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  summaryItem: { fontSize: 13, fontWeight: "500", color: "#334155" },
  filters: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    padding: 12,
    backgroundColor: "#fff",
  },
  filterBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    backgroundColor: "#fff",
  },
  filterBtnActive: { backgroundColor: "#F1F5F9" },
  filterText: { fontSize: 13, color: "#64748B" },
  filterTextActive: { fontWeight: "600", color: "#0F172A" },
  list: { padding: 12, paddingBottom: 100 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  company: { fontSize: 16, fontWeight: "700", color: "#0F172A", flex: 1 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  badgeText: { color: "#fff", fontSize: 11, fontWeight: "600" },
  title: { fontSize: 15, color: "#334155", marginBottom: 4 },
  meta: { fontSize: 13, color: "#94A3B8" },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 30,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#2563EB",
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  fabText: { color: "#fff", fontSize: 28, fontWeight: "300", lineHeight: 30 },
});