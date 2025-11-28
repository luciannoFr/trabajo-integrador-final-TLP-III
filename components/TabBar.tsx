import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { usePathname, useRouter } from "expo-router";
import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";

export default function TabBar() {
  const router = useRouter();
  const pathname = usePathname();

  const isActive = (routeName: string) => pathname.includes(routeName);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["rgba(15, 23, 42, 0.95)", "rgba(30, 27, 75, 0.95)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.gradient}
      >
        <TouchableOpacity
          style={styles.tab}
          onPress={() => router.push("/home")}
          activeOpacity={0.7}
        >
          <View
            style={[
              styles.tabContent,
              isActive("/home") && styles.tabActive,
            ]}
          >
            <MaterialIcons
              name="dashboard"
              size={24}
              color={isActive("/home") ? "#06B6D4" : "rgba(255, 255, 255, 0.5)"}
            />
            {isActive("/home") && (
              <View style={styles.activeIndicator} />
            )}
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tab}
          onPress={() => router.push("/notas")}
          activeOpacity={0.7}
        >
          <View
            style={[
              styles.tabContent,
              isActive("/notas") && styles.tabActive,
            ]}
          >
            <MaterialIcons
              name="photo-library"
              size={24}
              color={isActive("/notas") ? "#A855F7" : "rgba(255, 255, 255, 0.5)"}
            />
            {isActive("/notas") && (
              <View style={[styles.activeIndicator, { backgroundColor: "#A855F7" }]} />
            )}
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tab}
          onPress={() => router.push("/productos")}
          activeOpacity={0.7}
        >
          <View
            style={[
              styles.tabContent,
              isActive("/productos") && styles.tabActive,
            ]}
          >
            <MaterialIcons
              name="shopping-bag"
              size={24}
              color={isActive("/productos") ? "#FB923C" : "rgba(255, 255, 255, 0.5)"}
            />
            {isActive("/productos") && (
              <View style={[styles.activeIndicator, { backgroundColor: "#FB923C" }]} />
            )}
          </View>
        </TouchableOpacity>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  gradient: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingBottom: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.1)",
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
  },
  tabContent: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  tabActive: {},
  activeIndicator: {
    position: "absolute",
    bottom: -8,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#06B6D4",
    marginTop: 8,
  },
});
