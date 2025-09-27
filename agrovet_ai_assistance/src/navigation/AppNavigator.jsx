// adding grey bakcground in sidebar
// src/navigation/AppNavigator.js
import React, { useState, useEffect } from "react";
import { NavigationContainer, CommonActions } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerItem,
} from "@react-navigation/drawer";
import {
  Dimensions,
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Image,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Screens
import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import MainScreen from "../screens/MainScreen";
import AuthLoadingScreen from "../screens/AuthLoadingScreen";
import PlantDiseasePage from "../pages/PlantDiseasePage";
import CottonPestsPage from "../pages/CottonPestsPage";
import TomatoPage from "../pages/TomatoPage";
import BananaPage from "../pages/BananaPage";
import MangoPage from "../pages/MangoPage";
import SoilNutritionPage from "../pages/SoilNutritionPage";
import HistoryPage from "../pages/HistoryPage";

// Logo
import Logo from "../../assets/asc_name_title.png";

const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();

// Custom hook for responsive screen size
const useScreenSize = () => {
  const [screenSize, setScreenSize] = useState(Dimensions.get("window"));

  useEffect(() => {
    const subscription = Dimensions.addEventListener("change", ({ window }) => {
      setScreenSize(window);
    });
    return () => subscription?.remove();
  }, []);

  return screenSize;
};

// Check if device is a laptop/tablet (wide screen)
const isLargeScreen = (width) => width >= 768;

// Custom Drawer Content
const CustomDrawerContent = (props) => {
  const [fruitsExpanded, setFruitsExpanded] = useState(false);

  const state = props.state;
  const currentRouteName = state.routeNames[state.index];

  const handleLogout = async () => {
    await AsyncStorage.removeItem("accessToken");
    props.navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: "Login" }],
      })
    );
  };

  const isActive = (screenName) => currentRouteName === screenName;

  return (
    <DrawerContentScrollView {...props} style={styles.drawerContent}>
      {/* Logo */}
      <View style={styles.logoContainer}>
        <Image source={Logo} style={styles.logo} resizeMode="cover" />
      </View>

      {/* Home */}
      <DrawerItem
        label="Home"
        onPress={() => props.navigation.navigate("Home")}
        icon={({ color, size }) => (
          <Ionicons name="home-outline" size={size} color={color} />
        )}
        style={isActive("Home") ? styles.activeItem : null}
        labelStyle={[
          styles.drawerLabel,
          isActive("Home") ? styles.activeLabel : {},
        ]}
      />

      {/* Fruits */}
      <TouchableOpacity
        style={[
          styles.groupHeader,
          isActive("Tomato") || isActive("Banana") || isActive("Mango")
            ? styles.activeGroupHeader
            : null,
        ]}
        onPress={() => setFruitsExpanded(!fruitsExpanded)}
      >
        <View style={[styles.groupHeaderContent, { marginLeft: 0 }]}>
          <Ionicons
            name="nutrition-outline"
            size={25}
            color={
              isActive("Tomato") || isActive("Banana") || isActive("Mango")
                ? "#fff"
                : "#333"
            }
          />
          <Text
            style={[
              styles.groupText,
              isActive("Tomato") || isActive("Banana") || isActive("Mango")
                ? styles.activeGroupText
                : {},
            ]}
          >
            Fruits
          </Text>
        </View>
        <Ionicons
          name={fruitsExpanded ? "chevron-up-outline" : "chevron-down-outline"}
          size={20}
          color={
            isActive("Tomato") || isActive("Banana") || isActive("Mango")
              ? "#fff"
              : "#333"
          }
        />
      </TouchableOpacity>

      {fruitsExpanded && (
        <View style={styles.groupItems}>
          <DrawerItem
            label="Tomato"
            onPress={() => props.navigation.navigate("Tomato")}
            style={isActive("Tomato") ? styles.activeItem : null}
            labelStyle={[
              styles.drawerLabel,
              isActive("Tomato") ? styles.activeLabel : {},
            ]}
          />
          <DrawerItem
            label="Banana"
            onPress={() => props.navigation.navigate("Banana")}
            style={isActive("Banana") ? styles.activeItem : null}
            labelStyle={[
              styles.drawerLabel,
              isActive("Banana") ? styles.activeLabel : {},
            ]}
          />
          <DrawerItem
            label="Mango"
            onPress={() => props.navigation.navigate("Mango")}
            style={isActive("Mango") ? styles.activeItem : null}
            labelStyle={[
              styles.drawerLabel,
              isActive("Mango") ? styles.activeLabel : {},
            ]}
          />
        </View>
      )}

      {/* Plant Disease */}
      <DrawerItem
        label="Plant Disease"
        onPress={() => props.navigation.navigate("PlantDisease")}
        icon={({ color, size }) => (
          <Ionicons name="leaf-outline" size={size} color={color} />
        )}
        style={isActive("PlantDisease") ? styles.activeItem : null}
        labelStyle={[
          styles.drawerLabel,
          isActive("PlantDisease") ? styles.activeLabel : {},
        ]}
      />

      {/* Cotton Pests */}
      <DrawerItem
        label="Cotton Pests"
        onPress={() => props.navigation.navigate("CottonPests")}
        icon={({ color, size }) => (
          <Ionicons name="bug-outline" size={size} color={color} />
        )}
        style={isActive("CottonPests") ? styles.activeItem : null}
        labelStyle={[
          styles.drawerLabel,
          isActive("CottonPests") ? styles.activeLabel : {},
        ]}
      />

      {/* Soil Nutrition */}
      <DrawerItem
        label="Soil Nutrition"
        onPress={() => props.navigation.navigate("SoilNutrition")}
        icon={({ color, size }) => (
          <Ionicons name="medical-outline" size={size} color={color} />
        )}
        style={isActive("SoilNutrition") ? styles.activeItem : null}
        labelStyle={[
          styles.drawerLabel,
          isActive("SoilNutrition") ? styles.activeLabel : {},
        ]}
      />

      {/* History */}
      <DrawerItem
        label="History"
        onPress={() => props.navigation.navigate("History")}
        icon={({ color, size }) => (
          <Ionicons name="time-outline" size={size} color={color} />
        )}
        style={isActive("History") ? styles.activeItem : null}
        labelStyle={[
          styles.drawerLabel,
          isActive("History") ? styles.activeLabel : {},
        ]}
      />

      {/* Logout */}
      <DrawerItem
        label="Logout"
        onPress={handleLogout}
        icon={({ color, size }) => (
          <Ionicons name="log-out-outline" size={size} color={color} />
        )}
        style={[styles.logoutItem, { marginTop: "auto" }]}
        labelStyle={styles.drawerLabel}
      />
    </DrawerContentScrollView>
  );
};

const styles = StyleSheet.create({
  drawerContent: { flex: 1 },
  logoContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 15,
    marginHorizontal: 16,
  },
  logo: {
    width: "100%",
    height: 80,
    borderRadius: 20,
    backgroundColor: "#fff",
    ...Platform.select({
      ios: {
        shadowColor: "#fff",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.6,
        shadowRadius: 6,
      },
      android: {
        elevation: 8,
      },
      default: {
        boxShadow: "0px 4px 12px rgba(255,255,255,0.6)",
      },
    }),
  },
  groupHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 8,
    borderRadius: 8,
    marginVertical: 4,
  },
  groupHeaderContent: { flexDirection: "row", alignItems: "center" },
  activeGroupHeader: { backgroundColor: "#14B8A6" },
  groupText: { fontSize: 16, marginLeft: 8, fontWeight: "500" },
  activeGroupText: { color: "#fff", fontWeight: "600" },
  groupItems: { paddingLeft: 24 },
  drawerLabel: { fontSize: 14, fontWeight: "500" },
  activeLabel: { color: "#fff", fontWeight: "600" },
  activeItem: {
    backgroundColor: "#14B8A6",
    borderRadius: 8,
    marginHorizontal: 8,
    marginVertical: 2,
  },
  logoutItem: {
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
    marginTop: 20,
  },
});

// Main Drawer Navigator
const MainDrawer = () => {
  const screenSize = useScreenSize();
  const isLarge = isLargeScreen(screenSize.width);

  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={({ navigation }) => ({
        // On large screens → hide header & hamburger
        headerShown: !isLarge ? true : false,
        headerTitle: "",
        headerStyle: {
          backgroundColor: !isLarge ? "#fff" : "transparent", // white on phone, no green
          elevation: 0, // remove shadow on Android
          shadowOpacity: 0, // remove shadow on iOS
        },
        headerTintColor: "#000", // black icons/text for white background
        drawerStyle: {
          backgroundColor: "#d3d3d3",
          width: isLarge ? 280 : 250,
        },
        drawerActiveTintColor: "#14B8A6",
        drawerInactiveTintColor: "#333",
        drawerLabelStyle: { fontSize: 14, fontWeight: "500" },
        headerLeft: !isLarge
          ? () => (
              <TouchableOpacity onPress={() => navigation.toggleDrawer()}>
                <Ionicons
                  name="menu"
                  size={28}
                  color="#000" // black hamburger icon for white background
                  style={{ marginLeft: 15 }}
                />
              </TouchableOpacity>
            )
          : undefined,
        drawerType: isLarge ? "permanent" : "front",
        swipeEnabled: !isLarge,
        overlayColor: "rgba(0,0,0,0.5)",
      })}
    >
      <Drawer.Screen
        name="Home"
        component={MainScreen}
        options={{ drawerItemStyle: { height: 0 } }}
      />
      <Drawer.Screen
        name="PlantDisease"
        component={PlantDiseasePage}
        options={{ drawerItemStyle: { height: 0 } }}
      />
      <Drawer.Screen
        name="CottonPests"
        component={CottonPestsPage}
        options={{ drawerItemStyle: { height: 0 } }}
      />
      <Drawer.Screen
        name="SoilNutrition"
        component={SoilNutritionPage}
        options={{ drawerItemStyle: { height: 0 } }}
      />
      {/* Fruits */}
      <Drawer.Screen
        name="Tomato"
        component={TomatoPage}
        options={{ drawerItemStyle: { height: 0 } }}
      />
      <Drawer.Screen
        name="Banana"
        component={BananaPage}
        options={{ drawerItemStyle: { height: 0 } }}
      />
      <Drawer.Screen
        name="Mango"
        component={MangoPage}
        options={{ drawerItemStyle: { height: 0 } }}
      />
      <Drawer.Screen
        name="History"
        component={HistoryPage}
        options={{ drawerItemStyle: { height: 0 } }}
      />
    </Drawer.Navigator>
  );
};

const AppNavigator = () => (
  <NavigationContainer>
    <Stack.Navigator
      initialRouteName="AuthLoading"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="AuthLoading" component={AuthLoadingScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="MainApp" component={MainDrawer} />
    </Stack.Navigator>
  </NavigationContainer>
);

export default AppNavigator;