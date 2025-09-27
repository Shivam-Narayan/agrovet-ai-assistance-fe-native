import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
  Platform,
  Pressable,
  ActivityIndicator,
  Modal,
  ImageBackground,
  ScrollView,
  KeyboardAvoidingView,
} from "react-native";
import axios from "axios";
import { Ionicons } from "@expo/vector-icons";
import { BASE_URL } from "../config/config";

const RegisterScreen = ({ navigation }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Refs for input focus management
  const emailInputRef = useRef(null);
  const passwordInputRef = useRef(null);
  const confirmPasswordInputRef = useRef(null);

  const handleRegister = async () => {
    if (!name || !email || !password || !confirmPassword) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${BASE_URL}/api/register/`, {
        name,
        email,
        password,
        confirm_password: confirmPassword,
      });

      if (response.data && response.data.message === "User registered successfully") {
        setShowSuccessModal(true);
      } else {
        Alert.alert("Registration Failed", response.data.message || "Please try again");
      }
    } catch (error) {
      console.log("Registration error:", error);
      Alert.alert("Error", "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleModalOk = () => {
    setShowSuccessModal(false);
    navigation.navigate("Login");
  };

  // Check if all fields are filled to enable the button
  const allFieldsFilled = name && email && password && confirmPassword;

  return (
    <ImageBackground
      source={require('../../assets/login_bgimg.jpg')}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContainer}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={[styles.container, Platform.OS === "web" ? styles.webContainer : styles.mobileContainer]}>
              <Text style={styles.title}>Create Account</Text>

              {/* Name Input */}
              <View style={styles.inputWrapper}>
                <Ionicons name="person-outline" size={20} color="#555" style={styles.icon} />
                <TextInput
                  style={styles.input}
                  placeholder="Full Name"
                  value={name}
                  onChangeText={setName}
                  placeholderTextColor="#888"
                  returnKeyType="next"
                  onSubmitEditing={() => emailInputRef.current && emailInputRef.current.focus()}
                  blurOnSubmit={false}
                />
              </View>

              {/* Email Input */}
              <View style={styles.inputWrapper}>
                <Ionicons name="mail-outline" size={20} color="#555" style={styles.icon} />
                <TextInput
                  style={styles.input}
                  placeholder="Email"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  placeholderTextColor="#888"
                  ref={emailInputRef}
                  returnKeyType="next"
                  onSubmitEditing={() => passwordInputRef.current && passwordInputRef.current.focus()}
                  blurOnSubmit={false}
                />
              </View>

              {/* Password Input */}
              <View style={styles.inputWrapper}>
                <Ionicons name="lock-closed-outline" size={20} color="#555" style={styles.icon} />
                <TextInput
                  style={styles.input}
                  placeholder="Password"
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                  placeholderTextColor="#888"
                  ref={passwordInputRef}
                  returnKeyType="next"
                  onSubmitEditing={() => confirmPasswordInputRef.current && confirmPasswordInputRef.current.focus()}
                  blurOnSubmit={false}
                />
                <Pressable onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color="#555"
                  />
                </Pressable>
              </View>

              {/* Confirm Password Input */}
              <View style={styles.inputWrapper}>
                <Ionicons name="lock-closed-outline" size={20} color="#555" style={styles.icon} />
                <TextInput
                  style={styles.input}
                  placeholder="Confirm Password"
                  secureTextEntry={!showConfirmPassword}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholderTextColor="#888"
                  ref={confirmPasswordInputRef}
                  returnKeyType="done"
                  onSubmitEditing={handleRegister}  // for mobile
                  onKeyPress={({ nativeEvent }) => {
                    if (Platform.OS === "web" && nativeEvent.key === "Enter") {
                      handleRegister();
                    }
                  }}
                />

                <Pressable onPress={() => setShowConfirmPassword(!showConfirmPassword)} style={styles.eyeIcon}>
                  <Ionicons
                    name={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color="#555"
                  />
                </Pressable>
              </View>

              {/* Register Button */}
              <Pressable
                style={({ pressed }) => [
                  styles.registerButton,
                  { opacity: !allFieldsFilled ? 0.5 : pressed || loading ? 0.7 : 1 },
                ]}
                onPress={handleRegister}
                disabled={!allFieldsFilled || loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.registerText}>Register</Text>
                )}
              </Pressable>

              {/* Login Link */}
              <Text style={styles.link} onPress={() => navigation.navigate("Login")}>
                Already have an account?{" "}
                <Text style={[
                  styles.loginLinkText,
                  Platform.OS !== "web" && styles.mobileLoginLinkText
                ]}>
                  Login
                </Text>
              </Text>

              {/* Success Modal */}
              <Modal
                visible={showSuccessModal}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setShowSuccessModal(false)}
              >
                <View style={styles.modalOverlay}>
                  <View style={styles.modalContent}>
                    <View style={styles.successIconContainer}>
                      <Ionicons name="checkmark-circle" size={40} color="#4CAF50" />
                    </View>
                    <Text style={styles.modalTitle}>Success!</Text>
                    <Text style={styles.modalMessage}>Registration successful</Text>
                    <Pressable
                      style={({ pressed }) => [
                        styles.modalButton,
                        { opacity: pressed ? 0.8 : 1 }
                      ]}
                      onPress={handleModalOk}
                    >
                      <Text style={styles.modalButtonText}>Continue to Login</Text>
                    </Pressable>
                  </View>
                </View>
              </Modal>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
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
  webContainer: {
    width: 500,
    borderWidth: 1,
    borderColor: "rgba(221, 221, 221, 0.15)",
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
    paddingVertical: 30,
    maxWidth: 500,
  },
  mobileContainer: {
    width: "90%",
    borderRadius: 20,
    padding: 30,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
    paddingVertical: 35,
    marginVertical: 10,
    maxHeight: "85%",
    maxWidth: 400,
    minHeight: 500,
  },
  title: {
    fontSize: Platform.OS === "web" ? 28 : 26,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 30,
    color: "#333",
    textShadowColor: "#ffffff",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    paddingHorizontal: 12,
    marginBottom: 25,
    backgroundColor: "rgba(249, 249, 249, 0.6)",
    height: 55,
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
  registerButton: {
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
  registerText: {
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
  loginLinkText: {
    fontWeight: "bold",
    color: "#000000ff",
  },
  mobileLoginLinkText: {
    color: "#ffffff",
    fontWeight: "bold",
    textShadowColor: "rgba(0, 0, 0, 0.5)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "white",
    padding: 25,
    borderRadius: 15,
    alignItems: "center",
    width: "100%",
    maxWidth: 320,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  successIconContainer: {
    marginBottom: 15,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#333",
    textAlign: "center",
  },
  modalMessage: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 25,
    color: "#555",
    lineHeight: 22,
  },
  modalButton: {
    backgroundColor: "#4CAF50",
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
  },
  modalButtonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 16,
  },
});

export default RegisterScreen;
