// src/pages/CottonPestsPage.jsx
import React, { useState } from "react";
import {
  View,
  Text,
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
import WebCamera from "../components/WebCamera"; 
import { BASE_URL } from "../config/config";

// ✅ Pest Descriptions Mapping
const pestDescriptions = {
  "Bollworm": `🪱 Bollworms are among the most destructive pests of cotton.
They bore into cotton bolls, squares, and flowers, feeding on seeds and lint.
Damage causes premature fruit drop, reduced yield, and poor fiber quality.`,

  "Red Cotton Bug": `🐞 A sap-sucking insect found mostly on cotton bolls.
Feeds on developing seeds, causing lint staining (reddish/yellowish).
Makes cotton less marketable.`,

  "American Bollworm": `🪱 A highly polyphagous pest.
Attacks buds, flowers, and bolls by boring into them.
Causes direct seed damage and heavy economic losses.`,

  "Cotton Aphid": `🦟 Tiny insects colonizing leaves, stems, and buds.
Suck plant sap → curling/yellowing/stunted growth.
Secrete honeydew that promotes sooty mold.`,

  "Thrips": `🪰 Small insects with fringed wings.
Feed on leaves & buds → silvering/curling of leaves, poor bud growth.
Infestations worsen in dry weather.`,

  "Whitefly": `🦟 Major cotton pest worldwide.
Feeds on leaf undersides, causing yellowing, stunting, & sooty mold.
Also transmits Cotton Leaf Curl Virus (CLCuV).`,

  "Leafhopper": `🪲 Very active sap-sucking pest.
Causes "hopper burn" – leaf margins curl, turn brown & dry.
Severe infestations reduce photosynthesis & yield.`,

  "Spider Mite": `🕷️ Tiny pests colonizing undersides of leaves.
Cause yellow speckling → bronzing → leaf drop.
Flare-ups in hot, dry weather.`,

  "Cotton Stainer": `🐞 Close relative of the red cotton bug.
Feeds on bolls, excretes fluids that stain lint reddish/yellowish.
Directly lowers cotton quality and market value.`,
};

// ✅ Alias mapping (model → common name)
const pestAliases = {
  "Helicoverpa armigera": "American Bollworm",
  "Pink Bollworm": "Bollworm",
  "Dysdercus spp.": "Red Cotton Bug",
  "Dysdercus cingulatus": "Cotton Stainer",
  "Aphis gossypii": "Cotton Aphid",
  "Bemisia tabaci": "Whitefly",
  "Amrasca biguttula biguttula": "Leafhopper",
  "Tetranychus spp.": "Spider Mite",
};

const CottonPestsPage = () => {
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
      const url = `${BASE_URL}/api/predict/?model_name=${encodeURIComponent("Cotton Pests")}`;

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

  // ✅ Unified Prediction Renderer
  const renderPrediction = () => {
    if (!prediction?.results) return null;

    return prediction.results.map((result, index) => {
      const pestName = pestAliases[result.predicted_class] || result.predicted_class;
      const description = pestDescriptions[pestName];

      return (
        <View key={index} style={styles.predictionItem}>
          <Text style={styles.resultText}>
            <Text style={styles.bold}>Predicted Pest:</Text> {pestName}
          </Text>
          <Text style={styles.resultText}>
            <Text style={styles.bold}>Confidence:</Text> {(result.confidence * 100).toFixed(2)}%
          </Text>
          <ConfidenceBar confidence={result.confidence} />

          {description && (
            <View style={styles.descriptionBox}>
              <Text style={styles.descriptionText}>{description}</Text>
            </View>
          )}
        </View>
      );
    });
  };

  return (
    <View style={styles.mainContainer}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Cotton Pest Detection</Text>

        {/* Info Section */}
        <View style={styles.infoBox}>
          <Text style={styles.sectionTitle}>Cotton Pests Identification</Text>
          <Text style={styles.bulletPoint}>
            • Protect Your Cotton Crop: Identify Pests Before They Cause Havoc!
          </Text>
          <Text style={styles.bulletPoint}>
            • Identify Cotton Pests in Your Field Now!
          </Text>
          <Text style={styles.headline}>
            Our system identifies cotton pests such as aphids, bollworms, thrips, whiteflies, and more.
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

        {/* Analyze + Clear */}
        {image && (
          <View style={styles.analyzeButtonContainer}>
            <TouchableOpacity
              style={styles.analyzeButton}
              onPress={handleStart}
              disabled={loading}
            >
              <Text style={styles.analyzeButtonText}>
                {loading ? "Analyzing..." : "Start Analysis"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.analyzeButton, { backgroundColor: "#f44336" }]}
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
            <Text style={styles.resultTitle}>Detection Result:</Text>
            {renderPrediction()}
          </View>
        )}

        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* Web Camera */}
      {Platform.OS === "web" && showWebCamera && (
        <WebCamera
          onCapture={(uri) => {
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
    backgroundColor: "#f9f9f9"
  },

  scrollContent: {
    flexGrow: 1,
    padding: 20,
    alignItems: "center"
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#4CAF50",
    textAlign: "center"
  },

  infoBox: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#ddd",
    width: "100%"
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#333"
  },

  bulletPoint: {
    fontSize: 14,
    color: "#555",
    marginBottom: 6,
    lineHeight: 20
  },

  headline: {
    fontSize: 15,
    fontWeight: "600",
    marginTop: 10,
    color: "#222"
  },

  uploadSection: {
    marginBottom: 20,
    alignItems: "center",
    width: "100%"
  },

  uploadTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10
  },

  buttonRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 15
  },

  sourceButton: {
    flexDirection: "row",
    backgroundColor: "#007AFF",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    width: 150,
    marginHorizontal: 10
  },

  buttonText: {
    color: "#fff",
    marginLeft: 8,
    fontWeight: "bold"
  },

  previewImage: {
    width: 220,
    height: 220,
    marginTop: 10,
    borderRadius: 10
  },

  analyzeButtonContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 20
  },

  analyzeButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    width: 150,
    marginHorizontal: 5
  },

  analyzeButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16
  },

  loader: {
    marginVertical: 20
  },

  result: {
    width: "100%",
    padding: 15,
    borderRadius: 8,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    marginBottom: 20
  },

  resultTitle: {
    fontWeight: "bold",
    marginBottom: 10,
    fontSize: 16
  },

  resultText: {
    fontSize: 14,
    color: "#333",
    marginBottom: 6
  },

  predictionItem: {
    marginBottom: 15
  },

  bold: {
    fontWeight: "bold"
  },

  descriptionBox: {
    marginTop: 10,
    backgroundColor: "#f5f5f5",
    padding: 10,
    borderRadius: 8
  },

  descriptionText: {
    fontSize: 13,
    color: "#444",
    fontStyle: "italic",
    lineHeight: 18
  },

  progressBarContainer: {
    height: 10,
    width: "100%",
    backgroundColor: "#eee",
    borderRadius: 5,
    overflow: "hidden",
    marginVertical: 6
  },

  progressBar: {
    height: "100%",
    backgroundColor: "#4CAF50"
  },

  bottomPadding: {
    height: 40
  }
});

export default CottonPestsPage;