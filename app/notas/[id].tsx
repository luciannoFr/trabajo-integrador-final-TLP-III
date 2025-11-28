import TabBar from "@/components/TabBar";
import { MaterialIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Image, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Nota } from "./index";

const STORAGE_KEY = "@notas_fotograficas";

export default function NotaDetalleScreen() {
  const { id } = useLocalSearchParams();
  const [nota, setNota] = useState<Nota | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const cargarNota = async () => {
      try {
        const notasGuardadas = await AsyncStorage.getItem(STORAGE_KEY);
        if (notasGuardadas) {
          const notas: Nota[] = JSON.parse(notasGuardadas);
          const notaEncontrada = notas.find((n) => n.id === id);
          if (notaEncontrada) {
            setNota(notaEncontrada);
          }
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    cargarNota();
  }, [id]);

  const formatearFecha = (fecha: string) => {
    const date = new Date(fecha);
    return date.toLocaleDateString("es-ES", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1 }}>
        <LinearGradient
          colors={["#0F172A", "#1E1B4B", "#16213E"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.container}
        >
          <View style={styles.loadingContainer}>
            <MaterialIcons name="hourglass-empty" size={48} color="rgba(255, 255, 255, 0.3)" />
            <Text style={styles.loadingText}>Cargando nota...</Text>
          </View>
          <TabBar />
        </LinearGradient>
      </SafeAreaView>
    );
  }

  if (!nota) {
    return (
      <SafeAreaView style={{ flex: 1 }}>
        <LinearGradient
          colors={["#0F172A", "#1E1B4B", "#16213E"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.container}
        >
          <View style={styles.loadingContainer}>
            <MaterialIcons name="error-outline" size={48} color="rgba(255, 255, 255, 0.3)" />
            <Text style={styles.loadingText}>Nota no encontrada</Text>
          </View>
          <TabBar />
        </LinearGradient>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <LinearGradient
        colors={["#0F172A", "#1E1B4B", "#16213E"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.container}
      >
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => router.back()}
              activeOpacity={0.7}
            >
              <MaterialIcons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Detalles de Nota</Text>
            <View style={{ width: 40 }} />
          </View>

          {/* Imagen */}
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: nota.imagenUri }}
              style={styles.image}
              resizeMode="cover"
            />
            <LinearGradient
              colors={["transparent", "rgba(15, 23, 42, 0.8)"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={styles.imageOverlay}
            />
          </View>

          {/* Info Card */}
          <View style={styles.infoCard}>
            <Text style={styles.titulo}>{nota.titulo}</Text>

            <View style={styles.metaContainer}>
              <View style={styles.metaItem}>
                <MaterialIcons name="calendar-today" size={16} color="#06B6D4" />
                <Text style={styles.metaText}>
                  {formatearFecha(nota.fechaModificacion)}
                </Text>
              </View>
              <View style={styles.metaItem}>
                <MaterialIcons name="info" size={16} color="#A855F7" />
                <Text style={styles.metaText}>
                  ID: {nota.id.slice(0, 12)}...
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <Text style={styles.descripcionTitle}>Descripción</Text>
            <Text style={styles.descripcion}>{nota.descripcion}</Text>

            <View style={styles.divider} />

            {/* Acciones */}
            <View style={styles.actionsContainer}>
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => router.push(`/notas/edit/${nota.id}`)}
                activeOpacity={0.7}
              >
                <LinearGradient
                  colors={["#7C3AED", "#A855F7"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.actionGradient}
                >
                  <MaterialIcons name="edit" size={20} color="#FFFFFF" />
                  <Text style={styles.actionText}>Editar</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => {
                  router.back();
                }}
                activeOpacity={0.7}
              >
                <LinearGradient
                  colors={["rgba(99, 102, 241, 0.3)", "rgba(99, 102, 241, 0.1)"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.actionGradient}
                >
                  <MaterialIcons name="close" size={20} color="#06B6D4" />
                  <Text style={styles.actionTextSecondary}>Cerrar</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.spacer} />
        </ScrollView>

        <TabBar />
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.6)",
    marginTop: 12,
    fontWeight: "500",
  },
  imageContainer: {
    width: "100%",
    height: 320,
    overflow: "hidden",
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  imageOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 120,
  },
  infoCard: {
    marginHorizontal: 16,
    marginTop: -40,
    marginBottom: 20,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    padding: 20,
  },
  titulo: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 12,
  },
  metaContainer: {
    gap: 10,
    marginBottom: 16,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  metaText: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.6)",
    fontWeight: "500",
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    marginVertical: 16,
  },
  descripcionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "rgba(255, 255, 255, 0.8)",
    marginBottom: 8,
  },
  descripcion: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.7)",
    lineHeight: 22,
    fontWeight: "500",
  },
  actionsContainer: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
  },
  actionBtn: {
    flex: 1,
    borderRadius: 12,
    overflow: "hidden",
  },
  actionGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    gap: 8,
  },
  actionText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  actionTextSecondary: {
    color: "#06B6D4",
    fontSize: 14,
    fontWeight: "600",
  },
  spacer: {
    height: 20,
  },
});
