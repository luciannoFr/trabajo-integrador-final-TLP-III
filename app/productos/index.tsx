import TabBar from "@/components/TabBar";
import { MaterialIcons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface Producto {
  id: string;
  nombre: string;
  precio?: string;
}

export default function ProductosScreen() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [scanning, setScanning] = useState(false);
  const [editando, setEditando] = useState<Producto | null>(null);
  const [nombre, setNombre] = useState("");
  const [precio, setPrecio] = useState("");
  const [codigoActual, setCodigoActual] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [scanLoading, setScanLoading] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();

  if (!permission) return null;

  const handleAdd = () => {
    if (!codigoActual || !nombre.trim()) {
      Alert.alert("Error", "Completa todos los campos");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      const nuevo: Producto = { id: codigoActual, nombre: nombre.trim(), precio };
      setProductos([...productos, nuevo]);
      setNombre("");
      setPrecio("");
      setCodigoActual(null);
      setLoading(false);
      Alert.alert("Éxito", "Producto agregado ✅");
    }, 300);
  };

  const handleEdit = () => {
    if (!editando) return;
    setLoading(true);
    setTimeout(() => {
      setProductos(
        productos.map((p) =>
          p.id === editando.id
            ? { ...p, nombre: nombre.trim(), precio }
            : p
        )
      );
      setEditando(null);
      setNombre("");
      setPrecio("");
      setLoading(false);
      Alert.alert("Editado", "Producto actualizado ✅");
    }, 300);
  };

  const handleDelete = (id: string) => {
    Alert.alert("Eliminar", "¿Seguro?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: () => {
          setProductos(productos.filter((p) => p.id !== id));
          Alert.alert("Eliminado", "Producto removido 🗑️");
        },
      },
    ]);
  };

  if (scanning) {
    return (
      <View style={styles.scannerContainer}>
        <CameraView
          style={styles.scanner}
          onBarcodeScanned={({ data }) => {
            setScanLoading(true);
            setTimeout(() => {
              setCodigoActual(data);
              setScanLoading(false);
              setScanning(false);
            }, 600);
          }}
          barcodeScannerSettings={{
            barcodeTypes: ["qr", "ean13", "code128", "code39", "ean8"],
          }}
        />
        <View style={styles.scanOverlay}>
          {!scanLoading ? (
            <>
              <MaterialIcons name="qr-code-2" size={64} color="#06B6D4" />
              <Text style={styles.scanText}>Apunta al código</Text>
            </>
          ) : (
            <>
              <ActivityIndicator size="large" color="#06B6D4" />
              <Text style={styles.scanText}>Escaneando...</Text>
            </>
          )}
        </View>
        <TouchableOpacity
          style={styles.scanClose}
          onPress={() => {
            setScanning(false);
            setScanLoading(false);
          }}
        >
          <MaterialIcons name="close" size={28} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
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
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.headerSubtitle}>Mi Inventario</Text>
              <Text style={styles.headerTitle}>Gestión de Productos</Text>
            </View>
            <View style={styles.headerBadge}>
              <MaterialIcons name="shopping-bag" size={20} color="#FB923C" />
              <Text style={styles.headerBadgeText}>{productos.length}</Text>
            </View>
          </View>

          {/* Form Section */}
          {(codigoActual || editando) && (
            <View style={styles.formSection}>
              <LinearGradient
                colors={["#6366F1", "#8B5CF6"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.formGradient}
              >
                <Text style={styles.formTitle}>
                  {editando ? "Editar Producto" : "Nuevo Producto"}
                </Text>

                {codigoActual && (
                  <View style={styles.codigoDisplay}>
                    <MaterialIcons name="qr-code-2" size={20} color="#FFFFFF" />
                    <Text style={styles.codigoText}>{codigoActual}</Text>
                    <TouchableOpacity
                      onPress={() => {
                        setCodigoActual(null);
                        setNombre("");
                        setPrecio("");
                      }}
                    >
                      <MaterialIcons name="close" size={18} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                )}

                <View style={styles.inputs}>
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Nombre del producto *</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Ej: Laptop, Monitor, etc..."
                      placeholderTextColor="rgba(255, 255, 255, 0.4)"
                      value={nombre}
                      onChangeText={setNombre}
                    />
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Precio (opcional)</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Ej: 99.99"
                      placeholderTextColor="rgba(255, 255, 255, 0.4)"
                      value={precio}
                      onChangeText={setPrecio}
                      keyboardType="decimal-pad"
                    />
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.saveBtn}
                  onPress={editando ? handleEdit : handleAdd}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <>
                      <MaterialIcons
                        name={editando ? "save" : "add-circle"}
                        size={20}
                        color="#FFFFFF"
                      />
                      <Text style={styles.saveBtnText}>
                        {editando ? "Guardar Cambios" : "Agregar Producto"}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </LinearGradient>
            </View>
          )}

          {/* Products List */}
          {productos.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIconContainer}>
                <MaterialIcons name="inbox" size={56} color="rgba(255, 255, 255, 0.2)" />
              </View>
              <Text style={styles.emptyTitle}>Sin productos aún</Text>
              <Text style={styles.emptySubtitle}>
                Escanea un código QR o de barras para agregar productos
              </Text>
            </View>
          ) : (
            <View style={styles.productsList}>
              {productos.map((prod, idx) => (
                <View key={prod.id + idx} style={styles.productCard}>
                  <LinearGradient
                    colors={["rgba(251, 146, 60, 0.15)", "rgba(168, 75, 47, 0.1)"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.productGradient}
                  >
                    <View style={styles.productTop}>
                      <View style={styles.productIcon}>
                        <MaterialIcons name="local-offer" size={24} color="#FB923C" />
                      </View>
                      <View style={styles.productActions}>
                        <TouchableOpacity
                          style={styles.actionBtn}
                          onPress={() => {
                            setEditando(prod);
                            setNombre(prod.nombre);
                            setPrecio(prod.precio || "");
                          }}
                        >
                          <MaterialIcons name="edit" size={18} color="#06B6D4" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.actionBtn}
                          onPress={() => handleDelete(prod.id)}
                        >
                          <MaterialIcons name="delete" size={18} color="#EF4444" />
                        </TouchableOpacity>
                      </View>
                    </View>

                    <View style={styles.productInfo}>
                      <Text style={styles.productName}>{prod.nombre}</Text>
                      {prod.precio && (
                        <Text style={styles.productPrice}>${prod.precio}</Text>
                      )}
                      <Text style={styles.productCode}>
                        ID: {prod.id.slice(0, 12)}...
                      </Text>
                    </View>
                  </LinearGradient>
                </View>
              ))}
            </View>
          )}

          <View style={styles.spacer} />
        </ScrollView>

        {/* Scan Button */}
        {!codigoActual && !editando && (
          <TouchableOpacity
            style={styles.scanBtn}
            onPress={() => setScanning(true)}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={["#10B981", "#34D399"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.scanBtnGradient}
            >
              <MaterialIcons name="qr-code-scanner" size={28} color="#FFFFFF" />
            </LinearGradient>
          </TouchableOpacity>
        )}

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
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 100,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
  },
  headerSubtitle: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.6)",
    fontWeight: "500",
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  headerBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(251, 146, 60, 0.2)",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(251, 146, 60, 0.3)",
    gap: 6,
  },
  headerBadgeText: {
    color: "#FB923C",
    fontSize: 16,
    fontWeight: "700",
  },
  formSection: {
    marginBottom: 24,
  },
  formGradient: {
    borderRadius: 16,
    padding: 16,
  },
  formTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 12,
  },
  codigoDisplay: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.2)",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    marginBottom: 12,
    gap: 10,
  },
  codigoText: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
    fontFamily: "monospace",
  },
  inputs: {
    gap: 12,
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    color: "rgba(255, 255, 255, 0.8)",
    fontSize: 12,
    fontWeight: "600",
  },
  input: {
    backgroundColor: "rgba(0, 0, 0, 0.2)",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: "#FFFFFF",
    fontSize: 14,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0, 0, 0, 0.2)",
    borderRadius: 10,
    paddingVertical: 12,
    marginTop: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  saveBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 80,
  },
  emptyIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.6)",
    textAlign: "center",
    maxWidth: 280,
  },
  productsList: {
    gap: 12,
  },
  productCard: {
    borderRadius: 14,
    overflow: "hidden",
  },
  productGradient: {
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(251, 146, 60, 0.2)",
    borderRadius: 14,
  },
  productTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  productIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: "rgba(251, 146, 60, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  productActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
  },
  productInfo: {
    gap: 4,
  },
  productName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  productPrice: {
    fontSize: 16,
    color: "#34D399",
    fontWeight: "700",
  },
  productCode: {
    fontSize: 11,
    color: "rgba(255, 255, 255, 0.5)",
    fontWeight: "500",
  },
  spacer: {
    height: 20,
  },
  scanBtn: {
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
  scanBtnGradient: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  scannerContainer: {
    flex: 1,
    backgroundColor: "#000",
  },
  scanner: {
    flex: 1,
  },
  scanOverlay: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: [{ translateX: -40 }, { translateY: -40 }],
    alignItems: "center",
  },
  scanText: {
    color: "#06B6D4",
    fontSize: 14,
    fontWeight: "600",
    marginTop: 12,
  },
  scanClose: {
    position: "absolute",
    top: 40,
    right: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
});
