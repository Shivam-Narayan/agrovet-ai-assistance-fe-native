import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Platform,
  Pressable,
  ActivityIndicator,
  ImageBackground,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { BASE_URL } from "../config/config";

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [showSpinner, setShowSpinner] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      setSuccessMessage("❌ Please enter email and password");
      setTimeout(() => setSuccessMessage(""), 2500);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/api/login/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok && data.token) {
        await AsyncStorage.setItem("accessToken", data.token);

        // Determine user role
        let userRole = "user";
        if (
          email.toLowerCase().includes("admin") ||
          email === "admin@example.com" ||
          email === "your-admin-email@domain.com"
        ) {
          userRole = "admin";
        } else if (
          data.user_id &&
          ["1", "6", "7"].includes(data.user_id.toString())
        ) {
          userRole = "admin";
        }
        await AsyncStorage.setItem("role", userRole);
        if (data.name) {
          await AsyncStorage.setItem("userName", data.name);
        } else if (data.email) {
          await AsyncStorage.setItem("userName", data.email);
        }
        if (data.email) {
          await AsyncStorage.setItem("userEmail", data.email);
        }
        if (data.user_id) {
          await AsyncStorage.setItem("userId", data.user_id.toString());
        }

        setSuccessMessage("✅ Login successful!");
        setShowSpinner(true);
        setTimeout(() => {
          setSuccessMessage("");
          setShowSpinner(false);
          navigation.replace("MainApp");
        }, 1000); // 1 seconds spinner shown
      } else {
        setSuccessMessage(
          "❌ Login Failed: " + (data.message || "Invalid credentials")
        );
        setTimeout(() => setSuccessMessage(""), 2500);
      }
    } catch (error) {
      console.error("❌ Login error:", error);
      setSuccessMessage("Error: Something went wrong. Please try again.");
      setTimeout(() => setSuccessMessage(""), 2500);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground
      source={require("../../assets/login_bgimg.jpg")}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View
            style={[
              styles.container,
              Platform.OS === "web" ? styles.webContainer : styles.mobileContainer,
            ]}
          >
            {/* Title */}
            <View style={styles.titleWrapper}>
              <Text style={styles.title}>Login</Text>
            </View>

            {/* Email Input */}
            <View style={styles.inputWrapper}>
              <Ionicons
                name="mail-outline"
                size={20}
                color="#555"
                style={styles.icon}
              />
              <TextInput
                style={styles.input}
                placeholder="Email"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                placeholderTextColor="#888"
              />
            </View>

            {/* Password Input */}
            <View style={styles.inputWrapper}>
              <Ionicons
                name="lock-closed-outline"
                size={20}
                color="#555"
                style={styles.icon}
              />
              <TextInput
                style={styles.input}
                placeholder="Password"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                placeholderTextColor="#888"
                onSubmitEditing={handleLogin}  // <-- This enables login on Enter key
                // returnKeyType="done"            // Optionally show "done" key on mobile
              />
              <Pressable
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeIcon}
              >
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color="#555"
                />
              </Pressable>
            </View>

            {/* Login Button */}
            <Pressable
              style={({ pressed }) => [
                styles.loginButton,
                {
                  opacity:
                    !email || !password
                      ? 0.5
                      : pressed || loading
                        ? 0.7
                        : 1,
                },
              ]}
              onPress={handleLogin}
              disabled={!email || !password || loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.loginText}>Login</Text>
              )}
            </Pressable>

            {/* Register Link */}
            <Text
              style={styles.link}
              onPress={() => navigation.navigate("Register")}
            >
              Don't have an account?{" "}
              <Text
                style={[
                  styles.registerText,
                  Platform.OS !== "web" && styles.mobileRegisterText,
                ]}
              >
                Register
              </Text>
            </Text>
          </View>
        </ScrollView>
        {/* Success / Error Message Overlay */}
        {successMessage ? (
          <View style={styles.successOverlay}>
            <View style={styles.successBox}>
              <Text
                style={[
                  styles.successText,
                  successMessage.startsWith("✅")
                    ? styles.successOk
                    : styles.successError,
                ]}
              >
                {successMessage}
              </Text>
              {showSpinner && (
                <ActivityIndicator
                  size="large"
                  color="#36ad56"
                  style={{ marginTop: 15 }}
                  testID="spinner"
                />
              )}
            </View>
          </View>
        ) : null}
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: Platform.OS === "web" ? 0 : 20,
    minHeight: "100%",
  },
  container: {
    width: "100%",
    padding: 30,
  },
  titleWrapper: {
    height: 60,
    width: Platform.OS === "web" ? 400 : "100%",
    borderRadius: 12,
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 30,
    paddingHorizontal: 10,
  },
  title: {
    fontSize: Platform.OS === "web" ? 28 : 24,
    fontWeight: "bold",
    textAlign: "center",
    color: "#333",
    textShadowColor: "#ffffff",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
  webContainer: {
    width: 450,
    borderWidth: 1,
    borderColor: "rgba(221, 221, 221, 0.2)",
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.4)",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
    paddingVertical: 30,
  },
  mobileContainer: {
    width: "85%",
    borderRadius: 20,
    padding: 25,
    backgroundColor: "rgba(255, 255, 255, 0.4)",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
    paddingVertical: 30,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    paddingHorizontal: 12,
    marginBottom: 20,
    backgroundColor: "rgba(249, 249, 249, 0.7)",
    height: 50,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    fontSize: 16,
    color: "#333",
  },
  icon: {
    marginHorizontal: 6,
  },
  eyeIcon: {
    padding: 5,
  },
  loginButton: {
    backgroundColor: "#007bff",
    paddingVertical: 16,
    borderRadius: 10,
    marginTop: 20,
    height: 55,
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  loginText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 17,
  },
  link: {
    marginTop: 30,
    textAlign: "center",
    color: "#333",
    fontSize: 15,
  },
  registerText: {
    fontWeight: "bold",
    color: "#000000ff",
  },
  mobileRegisterText: {
    color: "#ffffff",
    fontWeight: "bold",
    textShadowColor: "rgba(0, 0, 0, 0.5)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  successOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    height: "100%",
    width: "100%",
    backgroundColor: "rgba(0,0,0,0.25)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  successBox: {
    backgroundColor: "#fff",
    borderRadius: 18,
    paddingHorizontal: 35,
    paddingVertical: 22,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 16,
    minWidth: 220,
    maxWidth: 340,
  },
  successText: {
    fontSize: 18,
    textAlign: "center",
    fontWeight: "500",
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  successOk: {
    color: "#36ad56",
  },
  successError: {
    color: "#d9383e",
  },
});

export default LoginScreen;
