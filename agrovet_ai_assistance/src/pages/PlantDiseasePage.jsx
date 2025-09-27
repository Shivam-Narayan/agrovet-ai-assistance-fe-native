// src/pages/PlantDiseasePage.jsx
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
import WebCamera from "../components/WebCamera"; // Adjust path if needed
import { BASE_URL } from "../config/config";

const PlantDiseasePage = ({ navigation }) => {
  const [image, setImage] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showWebCamera, setShowWebCamera] = useState(false);

  // Disease descriptions dictionary
  const diseaseInfo = {
    "apple scab": {
      title: "About Apple Scab",
      details: [
        "• Cause: Apple scab is caused by the fungus Venturia inaequalis. It thrives in cool, wet weather.",
        "• Symptoms: Olive-green to brown spots on leaves and fruit, distorted leaves, and reduced fruit quality.",
        "• Solutions: Use resistant apple varieties, prune trees for airflow, remove infected leaves, and apply fungicides like sulfur or captan during early growth.",
      ],
    },
    "black rot": {
      title: "About Black Rot",
      details: [
        "• Cause: Caused by the fungus Guignardia bidwellii, common in warm, humid areas.",
        "• Symptoms: Circular brown leaf spots with darker edges, fruit shriveling, and mummified berries.",
        "• Solutions: Remove mummified fruit, prune infected vines, improve air circulation, and use fungicides like mancozeb or myclobutanil.",
      ],
    },
    "cedar apple rust": {
      title: "About Cedar Apple Rust",
      details: [
        "• Cause: Caused by the fungus Gymnosporangium juniperi-virginianae, spreading between apple and cedar trees.",
        "• Symptoms: Orange rust spots on apple leaves and fruit, leading to defoliation and reduced yield.",
        "• Solutions: Remove nearby cedar trees, prune infected branches, and apply fungicides like myclobutanil or propiconazole.",
      ],
    },
    "strawberry leaf scorch": {
      title: "About Strawberry Leaf Scorch",
      details: [
        "• About: A common foliar disease of strawberries that reduces photosynthesis, weakens the plant, and lowers fruit yield.",
        "• Cause: Caused by the fungus Diplocarpon earlianum.",
        "• Symptoms: Small purple spots on leaves that enlarge, leading to scorched-looking brown areas. Severely infected leaves dry and die.",
        "• Weather Conditions: Favored by wet, humid weather with extended leaf wetness.",
        "• Solutions: Use resistant strawberry cultivars, improve field air circulation, avoid overhead irrigation, remove and destroy infected leaves, apply protective fungicides (e.g., captan, myclobutanil) if disease pressure is high.",
      ],
    },
    "tomato early blight": {
      title: "About Tomato Early Blight",
      details: [
        "• About: A destructive tomato disease affecting leaves, stems, and fruits, causing premature defoliation and reduced yields.",
        "• Cause: Caused by the fungus Alternaria solani.",
        "• Symptoms: Brown leaf spots with concentric rings ('target spots'), yellowing leaves, stem lesions, and dark sunken spots on fruits.",
        "• Weather Conditions: Warm (24–29°C), humid weather, frequent rains, and prolonged dew.",
        "• Solutions: Rotate with non-solanaceous crops, mulch soil to reduce spore splash, use resistant/tolerant varieties, apply fungicides (chlorothalonil, copper, or strobilurins) at early stages, remove and destroy infected debris.",
      ],
    },
    "corn cercospora leaf spot": {
      title: "About Corn (Maize) Cercospora Leaf Spot / Gray Leaf Spot",
      details: [
        "• About: One of the most yield-limiting foliar diseases of maize worldwide. Reduces photosynthetic area, leading to poor grain fill.",
        "• Cause: Caused by the fungus Cercospora zeae-maydis.",
        "• Symptoms: Narrow, rectangular, gray to tan lesions on leaves (usually parallel to veins). Severe cases lead to premature leaf death.",
        "• Weather Conditions: Warm, humid conditions with extended leaf wetness (≥12 hours).",
        "• Solutions: Rotate with non-corn crops, use resistant hybrids, reduce plant density to improve airflow, apply fungicides at tasseling if disease pressure is high, bury or remove corn residue.",
      ],
    },
    "tomato septoria leaf spot": {
      title: "About Tomato Septoria Leaf Spot",
      details: [
        "• About: A common foliar disease that primarily attacks leaves, rarely fruit, but can cause major defoliation and yield loss.",
        "• Cause: Caused by the fungus Septoria lycopersici.",
        "• Symptoms: Numerous small, circular spots with dark margins and grayish centers; black fruiting bodies may appear. Lower leaves are infected first, then disease spreads upward.",
        "• Weather Conditions: Cool (20–25°C), wet, and humid weather favors rapid spread.",
        "• Solutions: Remove and destroy infected leaves, rotate crops and avoid planting near last year's tomato/potato fields, stake plants and prune for better airflow, apply fungicides (chlorothalonil, mancozeb, or copper-based sprays).",
      ],
    },
    "pepper bacterial spot": {
      title: "About Pepper (Bell) Bacterial Spot",
      details: [
        "• About: A bacterial disease that causes spots on leaves, stems, and fruit, leading to defoliation, fruit blemishes, and reduced marketability.",
        "• Cause: Caused by the bacterium Xanthomonas campestris pv. vesicatoria.",
        "• Symptoms: Small, water-soaked leaf spots that enlarge and turn brown with yellow halos; fruit spots are raised, scabby, and reduce quality.",
        "• Weather Conditions: Warm, wet, and humid conditions (frequent rains, overhead irrigation) favor outbreaks.",
        "• Solutions: Use certified, disease-free seed and resistant varieties, avoid handling plants when wet, copper-based bactericides can help reduce spread, rotate with non-host crops (avoid tomato and pepper back-to-back), remove infected plant debris.",
      ],
    },
    "potato early blight": {
      title: "About Potato Early Blight",
      details: [
        "• About: A common fungal disease of potatoes that causes characteristic target-like leaf spots, premature defoliation, reduced photosynthesis, and yield loss.",
        "• Cause: Caused by the fungus Alternaria solani.",
        "• Symptoms: Small, dark brown to black spots on older leaves that enlarge into concentric 'target-like' rings. Leaves may yellow around the spots and eventually dry up and fall off. Can also infect stems and tubers, causing dark, sunken lesions.",
        "• Weather Conditions: Warm temperatures (24–29°C) and frequent periods of leaf wetness (dew, rain, or irrigation) favor disease development.",
        "• Solutions: Use certified, disease-free seed tubers, plant resistant or tolerant varieties if available, maintain good field sanitation, ensure proper plant spacing and avoid overhead irrigation, apply fungicides (chlorothalonil, mancozeb, or strobilurins) preventively, practice crop rotation with non-host crops.",
      ],
    },
    "squash powdery mildew": {
      title: "About Squash Powdery Mildew",
      details: [
        "• About: One of the most common and destructive diseases of squash and other cucurbits, reducing photosynthesis and yield if left unmanaged.",
        "• Cause: Caused by several fungi, most commonly *Podosphaera xanthii* and *Erysiphe cichoracearum*.",
        "• Symptoms: White, powdery fungal growth on upper leaf surfaces, stems, and sometimes fruit. Infected leaves may yellow, curl, and die prematurely, exposing fruit to sunscald.",
        "• Weather Conditions: Favored by warm, dry days with cool, humid nights. Disease often appears mid- to late-season.",
        "• Solutions: Plant resistant/tolerant squash varieties, provide good air circulation with proper spacing, avoid overhead irrigation, remove heavily infected leaves to slow spread, and apply fungicides (sulfur, potassium bicarbonate, chlorothalonil, or strobilurins) at early signs of infection.",
      ],
    },

  };

  const diseaseNameMap = {
    "grape black rot": "black rot",
    "tomato late blight": "tomato early blight", // If you want a separate entry, add to diseaseInfo
    "corn (maize) cercospora leaf spot gray leaf spot": "corn cercospora leaf spot",
    "pepper, bell bacterial spot": "pepper bacterial spot",
    "strawberry leaf scorch": "strawberry leaf scorch",
    "potato early blight": "potato early blight",
    "tomato septoria leaf spot": "tomato septoria leaf spot",
    // Add more mappings as needed
  };

  const normalizeDisease = (name) => {
    if (!name) return "";
    return name
      .toLowerCase()
      .replace(/_/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  };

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
        imageFile = { uri: image, name: "upload.jpg", type: "image/jpeg" };
      }

      const formData = new FormData();
      formData.append("image", imageFile);
      const token = await AsyncStorage.getItem("accessToken");
      const url = `${BASE_URL}/api/predict/?model_name=${encodeURIComponent(
        "Plant disease"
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

  const renderPrediction = () => {
    if (!prediction?.results) return null;
    const result = prediction.results[0];

    if (result.predicted_class) {
      const normalized = normalizeDisease(result.predicted_class);
      // Use mapping if available, else fallback to normalized
      const mappedKey = diseaseNameMap[normalized] || normalized;
      const disease = diseaseInfo[mappedKey];

      return (
        <View style={styles.predictionItem}>
          <Text style={styles.resultText}>
            Predicted Class:{" "}
            <Text style={styles.bold}>{result.predicted_class}</Text>
          </Text>
          <Text style={styles.resultText}>
            Confidence: {(result.confidence * 100).toFixed(2)}%
          </Text>
          <ConfidenceBar confidence={result.confidence} />

          {/* Show extra info if available */}
          {disease && (
            <View style={styles.diseaseInfoBox}>
              <Text style={styles.infoHeading}>{disease.title}</Text>
              {disease.details.map((line, idx) => (
                <Text key={idx} style={styles.diseaseText}>
                  {line}
                </Text>
              ))}
            </View>
          )}
        </View>
      );
    }
    return <Text>No prediction available</Text>;
  };

  return (
    <View style={styles.mainContainer}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Plant Disease Detection</Text>
        <View style={styles.infoBox}>
          <Text style={styles.description}>
            Upload an image of plant leaves to detect diseases and get recommendations.
          </Text>

          <Text style={styles.infoTitle}>Diagnose your plant's woes now</Text>

          <Text style={styles.numbered}>
            1. Catching plant diseases early is crucial for saving your precious crops. Our "Plant Disease Identification" feature acts as your personal plant doctor!
          </Text>
          <Text style={styles.numbered}>
            2. Simply upload a picture of your ailing plant, and our app will leverage image recognition technology to identify various diseases affecting a wide range of plants.
          </Text>
          <Text style={styles.numbered}>
            3. With a clear diagnosis, you can take swift action to treat the problem and protect your harvest. Our app provides information on common treatment options for each identified disease.
          </Text>
        </View>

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

        {/* Analyze & Clear Buttons in One Row */}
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

        {loading && (
          <ActivityIndicator size="large" color="blue" style={styles.loader} />
        )}

        {prediction && (
          <View style={styles.result}>
            <Text style={styles.resultTitle}>Detection Result:</Text>
            {renderPrediction()}
          </View>
        )}

        <View style={styles.bottomPadding} />
      </ScrollView>
      {/* Show web camera modal only on web */}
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
    marginBottom: 10,
    color: "#4CAF50",
    textAlign: "center",
  },
  description: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 15,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    color: "##333",
    textAlign: "center",
  },
  numbered: {
    fontSize: 14,
    color: "#444",
    marginBottom: 8,
    lineHeight: 20,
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
    flexDirection: "row",      // side by side
    justifyContent: "center",  // center horizontally
    alignItems: "center",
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
    width: 150,                // fixed width (consistent across pages)
    marginHorizontal: 5,       // spacing between buttons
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
    marginTop: 5,
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#4CAF50",
  },
  diseaseInfoBox: {
    marginTop: 15,
    padding: 12,
    backgroundColor: "#f1f8e9",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#cddc39",
  },
  infoHeading: {
    fontSize: 15,
    fontWeight: "bold",
    marginBottom: 6,
    color: "#2e7d32",
  },
  diseaseText: {
    fontSize: 13,
    color: "#333",
    marginBottom: 4,
    lineHeight: 18,
  },
  bottomPadding: {
    height: 40,
  },
});

export default PlantDiseasePage;