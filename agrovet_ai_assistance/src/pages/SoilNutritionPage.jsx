// src/pages/SoilNutritionPage.jsx
import React, { useState } from "react";
import {
  View,
  Text,
  Button,
  Image,
  StyleSheet,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  ScrollView,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import WebCamera from "../components/WebCamera"; // Adjust path if needed
import { BASE_URL } from "../config/config";

const SoilNutritionPage = ({ navigation }) => {
  const [image, setImage] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showWebCamera, setShowWebCamera] = useState(false);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });
    if (!result.canceled) {
      setImage(result.assets[0].uri);
      setPrediction(null);
    }
  };

  const takePhoto = async () => {
    if (Platform.OS === "web") {
      setShowWebCamera(true);
      return;
    }
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission required", "Camera access is needed to take photos");
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 1,
        allowsEditing: false,
        exif: false,
      });
      if (!result.canceled) {
        setImage(result.assets[0].uri);
        setPrediction(null);
      }
    } catch (error) {
      console.error("Camera error:", error);
      Alert.alert("Error", "Failed to access camera");
    }
  };

  const handleStart = async () => {
    if (!image) {
      Alert.alert("Error", "Please upload an image first");
      return;
    }

    try {
      setLoading(true);

      let imageFile;
      if (Platform.OS === "web") {
        const response = await fetch(image);
        const blob = await response.blob();
        imageFile = new File([blob], "upload.jpg", { type: blob.type });
      } else {
        imageFile = {
          uri: image,
          name: "upload.jpg",
          type: "image/jpeg",
        };
      }

      const formData = new FormData();
      formData.append("image", imageFile);
      const token = await AsyncStorage.getItem("accessToken");
      const url = `${BASE_URL}/api/predict/?model_name=${encodeURIComponent(
        "Soil Nutrition"
      )}`;

      const response = await axios.post(url, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setPrediction(response.data);
    } catch (error) {
      console.error(error.response?.data || error.message);
      Alert.alert("Error", "Prediction failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const ConfidenceBar = ({ confidence }) => (
    <View style={styles.progressBarContainer}>
      <View style={[styles.progressBar, { width: `${confidence * 100}%` }]} />
    </View>
  );

  const soilDescriptions = {
    "Alluvial soil": `🌱 Alluvial Soil

Best Crops: Rice, Wheat, Sugarcane, Maize, Cotton, Oilseeds, Pulses, Vegetables

Water Requirement: Moderate to High (good for irrigated farming)

Climate Suitability: Found in river plains and deltas; requires moderate rainfall and fertile conditions

Other Notes: Very fertile, rich in potash and lime, but sometimes deficient in nitrogen and phosphorus.`,
    "Black soil": `🌱 Black Soil (also called Regur Soil)

Best Crops: Cotton (most suitable), Soybean, Groundnut, Millets, Sunflower, Sorghum (Jowar)

Water Requirement: Moderate (retains moisture very well, so less frequent irrigation needed)

Climate Suitability: Best in hot, semi-arid to sub-humid climate with moderate rainfall

Other Notes: High capacity to retain moisture, rich in calcium and magnesium carbonates, but poor in nitrogen and phosphorus.`,
    "Clay soil": `🌱 Clay Soil

Best Crops: Rice (ideal due to high water retention), Sugarcane, Wheat, Pulses

Water Requirement: High (needs good irrigation management because water drains slowly)

Climate Suitability: Cool to warm climate with plenty of water availability

Other Notes: Very fine particles, high water-holding capacity, but poor drainage and aeration; needs proper management.`,
    "Red soil": `🌱 Red Soil

Best Crops: Groundnut, Millets, Cotton, Wheat, Pulses, Potatoes

Water Requirement: Low to Moderate (not as water-retentive, needs frequent irrigation)

Climate Suitability: Hot, semi-arid regions with light to moderate rainfall

Other Notes: Low fertility (deficient in nitrogen, phosphorus, and humus) but can be improved with fertilizers.`,
  };

  const renderPrediction = () => {
    if (!prediction?.results) return null;

    return prediction.results.map((result, index) => {
      const soilType = result.classifier_prediction;
      console.log("Detected soil type:", soilType); // Debug line
      const description = soilDescriptions[soilType];
      return (
        <View key={index} style={styles.predictionItem}>
          <Text style={styles.resultText}>
            <Text style={styles.bold}>Soil Type:</Text> {soilType}
          </Text>
          <Text style={styles.resultText}>
            <Text style={styles.bold}>Confidence:</Text>{" "}
            {(result.confidence * 100).toFixed(2)}%
          </Text>
          <ConfidenceBar confidence={result.confidence} />
          <Text style={styles.resultText}>
            <Text style={styles.bold}>Nutrient Value:</Text>{" "}
            {result.regression_prediction.toFixed(2)}
          </Text>
          {description && (
            <View style={{ marginTop: 10, backgroundColor: "#f5f5f5", padding: 10, borderRadius: 8 }}>
              <Text style={{ fontSize: 13, color: "#444", fontStyle: "italic" }}>
                {description}
              </Text>
            </View>
          )}
        </View>
      );
    });
  };

  return (
    <View style={styles.mainContainer}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Soil Nutrition Analysis</Text>

        {/* Info Section */}
        <View style={styles.infoBox}>
          <Text style={styles.subtitle}>Know Your Soil's Secrets</Text>
          <Text style={styles.subtitle}>Unlock the Key to Plant Health</Text>
          <Text style={styles.sectionTitle}>Analyze Your Soil Today!</Text>

          <Text style={styles.bullet}>
            {"\u2022"} Having healthy soil is the foundation of a thriving garden. But
            understanding complex soil test kits can be challenging. Our app simplifies
            the process!
          </Text>

          <Text style={styles.bullet}>
            {"\u2022"} Our "Soil pH Analysis" feature uses image recognition to analyze
            the color of your soil from a simple picture.
          </Text>

          <Text style={styles.bullet}>
            {"\u2022"} Soil pH refers to how acidic or alkaline your soil is. It directly
            affects the nutrients available to your plants. By knowing your soil's pH,
            you can make informed decisions about amending your soil to create the
            perfect environment for your plants to flourish.
          </Text>

          <Text style={styles.sectionTitle}>Here are the soil types we can identify:</Text>
          <Text style={styles.numbered}>1. Alluvial soil</Text>
          <Text style={styles.numbered}>2. Black soil</Text>
          <Text style={styles.numbered}>3. Clay soil</Text>
          <Text style={styles.numbered}>4. Red soil</Text>

          <Text style={styles.note}>
            Let our tool be your guide to understanding your soil better!
          </Text>
        </View>

        {/* Upload Section */}
        <View style={styles.uploadSection}>
          <Text style={styles.uploadTitle}>Choose Image Source:</Text>
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.sourceButton} onPress={pickImage}>
              <Ionicons name="image-outline" size={20} color="#fff" />
              <Text style={styles.buttonText}>Gallery</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.sourceButton} onPress={takePhoto}>
              <Ionicons name="camera-outline" size={20} color="#fff" />
              <Text style={styles.buttonText}>Camera</Text>
            </TouchableOpacity>
          </View>
          {image && <Image source={{ uri: image }} style={styles.previewImage} />}
        </View>

        {/* Analyze Button */}
        {/* Analyze + Clear Buttons Side-by-Side */}
        {/* Analyze + Clear Buttons */}
        {image && (
          <View style={styles.analyzeButtonContainer}>
            <TouchableOpacity
              style={styles.analyzeButton}
              onPress={handleStart}
              disabled={loading || !image}
            >
              <Text style={styles.analyzeButtonText}>
                {loading ? "Analyzing..." : "Start Analysis"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.analyzeButton, { backgroundColor: "#f44336", marginLeft: 10 }]}
              onPress={() => {
                setImage(null);
                setPrediction(null);
                setLoading(false);
              }}
              disabled={loading}
            >
              <Text style={styles.analyzeButtonText}>Clear</Text>
            </TouchableOpacity>
          </View>
        )}


        {loading && <ActivityIndicator size="large" color="blue" style={styles.loader} />}

        {/* Result Section */}
        {prediction && (
          <View style={styles.result}>
            <Text style={styles.resultTitle}>Analysis Result:</Text>
            {renderPrediction()}
          </View>
        )}

        <View style={styles.bottomPadding} />
      </ScrollView>
      {/* Show web camera modal only on web */}
      {Platform.OS === "web" && showWebCamera && (
        <WebCamera
          onCapture={uri => {
            setImage(uri);
            setPrediction(null);
          }}
          onClose={() => setShowWebCamera(false)}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: "#f9f9f9",
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    alignItems: "center",
  },
  infoBox: {
    width: "100%",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 5,
    color: "#4CAF50",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
    textAlign: "left",
    color: "#555",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 15,
    marginBottom: 6,
    textAlign: "left",
  },
  bullet: {
    fontSize: 14,
    color: "#444",
    marginBottom: 8,
    lineHeight: 20,
    textAlign: "left",
  },
  numbered: {
    fontSize: 14,
    color: "#444",
    marginBottom: 6,
    lineHeight: 20,
    textAlign: "left",
  },
  note: {
    fontSize: 14,
    fontStyle: "italic",
    color: "#666",
    marginTop: 10,
    marginBottom: 10,
    textAlign: "left",
  },
  uploadSection: {
    marginBottom: 20,
    alignItems: "center",
    width: "100%",
  },
  uploadTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 15,
  },
  sourceButton: {
    flexDirection: "row",
    backgroundColor: "#007AFF",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    width: 150,
    marginHorizontal: 10,
  },
  buttonText: {
    color: "#fff",
    marginLeft: 8,
    fontWeight: "bold",
  },
  previewImage: {
    width: 220,
    height: 220,
    marginTop: 10,
    borderRadius: 10,
  },
  analyzeButtonContainer: {
    flexDirection: "row",    // ✅ place buttons side by side
    justifyContent: "center",
    marginBottom: 20,
    width: "100%",
  },
  analyzeButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    width: 150,              // ✅ same fixed width as BananaPage
  },
  analyzeButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },

  loader: {
    marginVertical: 20,
  },
  result: {
    width: "100%",
    padding: 15,
    borderRadius: 8,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    marginBottom: 20,
  },
  resultTitle: {
    fontWeight: "bold",
    marginBottom: 10,
    fontSize: 16,
  },
  resultText: {
    fontSize: 14,
    color: "#333",
    marginBottom: 6,
  },
  predictionItem: {
    marginBottom: 15,
  },
  bold: {
    fontWeight: "bold",
  },
  progressBarContainer: {
    height: 10,
    width: "100%",
    backgroundColor: "#eee",
    borderRadius: 5,
    overflow: "hidden",
    marginVertical: 6,
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#4CAF50",
  },
  bottomPadding: {
    height: 40,
  },
});

export default SoilNutritionPage;
