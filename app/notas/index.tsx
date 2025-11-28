import TabBar from "@/components/TabBar";
import { MaterialIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { FlatList, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export interface Nota {
  id: string;
  titulo: string;
  descripcion: string;
  imagenUri: string;
  fechaCreacion: string;
  fechaModificacion: string;
}

const STORAGE_KEY = "@notas_fotograficas";

export default function NotasScreen() {
  const [notas, setNotas] = useState<Nota[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const cargarNotas = useCallback(async () => {
    try {
      const notasGuardadas = await AsyncStorage.getItem(STORAGE_KEY);
      if (notasGuardadas) {
        setNotas(JSON.parse(notasGuardadas));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    cargarNotas();
  }, []));

  useEffect(() => {
    cargarNotas();
  }, []);

  const formatearFecha = (fecha: string) => {
    const date = new Date(fecha);
    return date.toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
    });
  };

  const renderNota = ({ item, index }: { item: Nota; index: number }) => (
    <TouchableOpacity
      style={[styles.notaCard, index % 2 === 0 ? styles.cardLeft : styles.cardRight]}
      onPress={() => router.push(`/notas/${item.id}`)}
      activeOpacity={0.75}
    >
      <LinearGradient
        colors={index % 2 === 0 ? ["#7C3AED", "#A855F7"] : ["#DC2626", "#F97316"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.notaGradient}
      >
        <View style={styles.notaImageContainer}>
          <MaterialIcons name="image" size={40} color="rgba(255, 255, 255, 0.6)" />
        </View>

        <View style={styles.notaInfo}>
          <Text style={styles.notaTitulo} numberOfLines={2}>
            {item.titulo}
          </Text>
          <Text style={styles.notaDescripcion} numberOfLines={1}>
            {item.descripcion}
          </Text>
          <View style={styles.notaMeta}>
            <MaterialIcons name="calendar-today" size={12} color="rgba(255, 255, 255, 0.6)" />
            <Text style={styles.notaFecha}>{formatearFecha(item.fechaModificacion)}</Text>
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <LinearGradient
        colors={["#0F172A", "#1E1B4B", "#16213E"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.container}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.headerSubtitle}>Tu Galería</Text>
            <Text style={styles.headerTitle}>Notas Fotográficas</Text>
          </View>
          <View style={styles.headerStats}>
            <View style={styles.statBadge}>
              <Text style={styles.statCount}>{notas.length}</Text>
              <Text style={styles.statLabel}>notas</Text>
            </View>
          </View>
        </View>

        {loading ? (
          <View style={styles.centerContent}>
            <MaterialIcons name="hourglass-empty" size={48} color="rgba(255, 255, 255, 0.3)" />
            <Text style={styles.loadingText}>Cargando notas...</Text>
          </View>
        ) : notas.length === 0 ? (
          <View style={styles.centerContent}>
            <View style={styles.emptyIcon}>
              <MaterialIcons name="photo-library" size={56} color="rgba(255, 255, 255, 0.2)" />
            </View>
            <Text style={styles.emptyTitle}>No hay notas aún</Text>
            <Text style={styles.emptySubtitle}>Crea tu primera nota fotográfica</Text>
          </View>
        ) : (
          <FlatList
            data={notas}
            numColumns={2}
            renderItem={renderNota}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.gridContent}
            scrollEnabled={true}
            columnWrapperStyle={styles.row}
          />
        )}

        {/* FAB */}
        <TouchableOpacity
          style={styles.fab}
          onPress={() => router.push("/notas/create")}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={["#10B981", "#34D399"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.fabGradient}
          >
            <MaterialIcons name="add-photo-alternate" size={28} color="#FFFFFF" />
          </LinearGradient>
        </TouchableOpacity>

        <TabBar />
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  headerSubtitle: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.6)",
    fontWeight: "500",
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  headerStats: {
    alignItems: "center",
  },
  statBadge: {
    backgroundColor: "rgba(168, 85, 247, 0.2)",
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "rgba(168, 85, 247, 0.3)",
  },
  statCount: {
    fontSize: 18,
    fontWeight: "700",
    color: "#C084FC",
    textAlign: "center",
  },
  statLabel: {
    fontSize: 10,
    color: "rgba(255, 255, 255, 0.6)",
    marginTop: 2,
  },
  gridContent: {
    paddingHorizontal: 10,
    paddingBottom: 120,
  },
  row: {
    justifyContent: "space-between",
    marginBottom: 12,
  },
  notaCard: {
    width: "48%",
    borderRadius: 14,
    overflow: "hidden",
    shadowColor: "rgba(0, 0, 0, 0.2)",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  cardLeft: {
    marginRight: 2,
  },
  cardRight: {
    marginLeft: 2,
  },
  notaGradient: {
    paddingVertical: 16,
    paddingHorizontal: 12,
  },
  notaImageContainer: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: 10,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  notaInfo: {
    gap: 6,
  },
  notaTitulo: {
    fontSize: 13,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  notaDescripcion: {
    fontSize: 11,
    color: "rgba(255, 255, 255, 0.7)",
    fontWeight: "500",
  },
  notaMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  notaFecha: {
    fontSize: 10,
    color: "rgba(255, 255, 255, 0.5)",
    fontWeight: "500",
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  loadingText: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.6)",
    marginTop: 12,
    fontWeight: "500",
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.6)",
    textAlign: "center",
  },
  fab: {
    position: "absolute",
    bottom: 100,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    overflow: "hidden",
    shadowColor: "rgba(0, 0, 0, 0.3)",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  fabGradient: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
