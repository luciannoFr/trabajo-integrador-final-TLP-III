import { MaterialIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import type { Nota } from "./index";

const STORAGE_KEY = "@notas_fotograficas";

export default function CreateNota() {
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [imagenUri, setImagenUri] = useState<string | null>(null);
  const [mostrarCamera, setMostrarCamera] = useState(false);
  const [loading, setLoading] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<any>(null);
  const router = useRouter();

  const tomarFoto = async () => {
    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) {
        Alert.alert("Permiso denegado", "Necesitas dar permiso para usar la cámara");
        return;
      }
    }
    setMostrarCamera(true);
  };

  const seleccionarImagen = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert("Permiso denegado", "Necesitas dar permiso para acceder a la galería");
      return;
    }

const result = await ImagePicker.launchImageLibraryAsync({
  mediaTypes: ImagePicker.MediaTypeOptions.Images,
  allowsEditing: true,
  aspect: [4, 3],
  quality: 1,
});


    if (!result.canceled) {
      setImagenUri(result.assets[0].uri);
    }
  };

  const capturarFoto = async () => {
    try {
      setLoading(true);
      const photo = await cameraRef.current?.takePictureAsync();
      setImagenUri(photo.uri);
      setMostrarCamera(false);
    } catch (error) {
      Alert.alert("Error", "No se pudo capturar la foto");
    } finally {
      setLoading(false);
    }
  };

  const guardarNota = async () => {
    if (!titulo.trim()) {
      Alert.alert("Error", "El título es obligatorio");
      return;
    }
    if (!descripcion.trim()) {
      Alert.alert("Error", "La descripción es obligatoria");
      return;
    }
    if (!imagenUri) {
      Alert.alert("Error", "Debes capturar o seleccionar una imagen");
      return;
    }

    setLoading(true);
    try {
      const nuevaNota: Nota = {
        id: Date.now().toString(),
        titulo: titulo.trim(),
        descripcion: descripcion.trim(),
        imagenUri,
        fechaCreacion: new Date().toISOString(),
        fechaModificacion: new Date().toISOString(),
      };

      const notasGuardadas = await AsyncStorage.getItem(STORAGE_KEY);
      const notas: Nota[] = notasGuardadas ? JSON.parse(notasGuardadas) : [];
      notas.unshift(nuevaNota);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notas));

      Alert.alert("Éxito", "Nota creada correctamente", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert("Error", "No se pudo guardar la nota");
    } finally {
      setLoading(false);
    }
  };

  if (mostrarCamera) {
    return (
      <View style={styles.cameraContainer}>
        <CameraView ref={cameraRef} style={styles.camera} facing="back" />
        <View style={styles.cameraOverlay}>
          <View style={styles.cameraFrame} />
          <Text style={styles.cameraText}>Posiciona la imagen en el marco</Text>
        </View>
        <View style={styles.cameraControls}>
          <TouchableOpacity
            style={styles.cameraBtnCancel}
            onPress={() => setMostrarCamera(false)}
          >
            <MaterialIcons name="close" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.cameraBtnCapture} onPress={capturarFoto} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <MaterialIcons name="camera" size={28} color="#FFFFFF" />
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <LinearGradient
      colors={["#0F172A", "#1E1B4B"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>

        <Text style={styles.title}>Nueva Nota Fotográfica</Text>

        {/* Imagen */}
        <View style={styles.imageSection}>
          {imagenUri ? (
            <View style={styles.imageContainer}>
              <Image source={{ uri: imagenUri }} style={styles.image} />
              <TouchableOpacity
                style={styles.imageRemove}
                onPress={() => setImagenUri(null)}
              >
                <MaterialIcons name="close" size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.imagePlaceholder}>
              <MaterialIcons name="add-photo-alternate" size={48} color="rgba(255, 255, 255, 0.3)" />
              <Text style={styles.placeholderText}>Sin imagen</Text>
            </View>
          )}

          <View style={styles.imageButtons}>
            <TouchableOpacity style={styles.imageBtn} onPress={tomarFoto} activeOpacity={0.7}>
              <MaterialIcons name="camera-alt" size={20} color="#06B6D4" />
              <Text style={styles.imageBtnText}>Cámara</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.imageBtn} onPress={seleccionarImagen} activeOpacity={0.7}>
              <MaterialIcons name="image" size={20} color="#A855F7" />
              <Text style={styles.imageBtnText}>Galería</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Información */}
        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Información</Text>
          <TextInput
            style={styles.input}
            placeholder="Título de la nota"
            placeholderTextColor="rgba(255, 255, 255, 0.4)"
            value={titulo}
            onChangeText={setTitulo}
          />
          <TextInput
            style={[styles.input, styles.textarea]}
            placeholder="Descripción detallada"
            placeholderTextColor="rgba(255, 255, 255, 0.4)"
            value={descripcion}
            onChangeText={setDescripcion}
            multiline
          />
        </View>

        {/* Botón guardar */}
        <TouchableOpacity
          style={styles.saveButton}
          onPress={guardarNota}
          disabled={loading}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={["#10B981", "#34D399"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.saveGradient}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <MaterialIcons name="check-circle" size={20} color="#FFFFFF" />
                <Text style={styles.saveText}>Guardar Nota</Text>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 40,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 24,
  },
  imageSection: {
    marginBottom: 28,
  },
  imageContainer: {
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 12,
    position: "relative",
  },
  image: {
    width: "100%",
    aspectRatio: 4 / 3,
  },
  imageRemove: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  imagePlaceholder: {
    width: "100%",
    aspectRatio: 4 / 3,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.1)",
    borderStyle: "dashed",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  placeholderText: {
    color: "rgba(255, 255, 255, 0.5)",
    marginTop: 8,
    fontSize: 13,
  },
  imageButtons: {
    flexDirection: "row",
    gap: 10,
  },
  imageBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    gap: 6,
  },
  imageBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
  infoSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "rgba(255, 255, 255, 0.7)",
    marginBottom: 12,
  },
  input: {
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: "#FFFFFF",
    fontSize: 14,
    marginBottom: 10,
  },
  textarea: {
    height: 100,
    textAlignVertical: "top",
  },
  saveButton: {
    borderRadius: 10,
    overflow: "hidden",
    marginBottom: 20,
  },
  saveGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    gap: 8,
  },
  saveText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: "#000",
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    pointerEvents: "none",
  },
  cameraFrame: {
    width: 280,
    height: 210,
    borderWidth: 2,
    borderColor: "rgba(6, 182, 212, 0.5)",
    borderRadius: 10,
  },
  cameraText: {
    color: "#06B6D4",
    fontSize: 13,
    marginTop: 12,
    fontWeight: "500",
  },
  cameraControls: {
    position: "absolute",
    bottom: 30,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  cameraBtnCancel: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(255, 0, 0, 0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  cameraBtnCapture: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(6, 182, 212, 0.3)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#06B6D4",
  },
});