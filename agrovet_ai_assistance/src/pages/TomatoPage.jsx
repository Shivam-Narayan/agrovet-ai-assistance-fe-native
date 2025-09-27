// src/pages/TomatoPage.jsx
import React, { useState, useRef } from "react";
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
    Dimensions,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { BarChart } from "react-native-chart-kit";   // ✅ Added
import WebCamera from "../components/WebCamera"; // Adjust path if needed
import { BASE_URL } from "../config/config";

const TomatoPage = ({ navigation }) => {
    const [image, setImage] = useState(null);
    const [prediction, setPrediction] = useState(null);
    const [loading, setLoading] = useState(false);
    const [chartWidth, setChartWidth] = useState(0);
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
                imageFile = { uri: image, name: "upload.jpg", type: "image/jpeg" };
            }

            const formData = new FormData();
            formData.append("image", imageFile);
            const token = await AsyncStorage.getItem("accessToken");
            const url = `${BASE_URL}/api/predict/?model_name=${encodeURIComponent("Tomato")}`;

            const response = await axios.post(url, formData, {
                headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" },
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

    // ✅ Function to calculate percentages for chart
    const getChartData = () => {
        if (!prediction?.results?.[0]?.predictions) return null;
        const preds = prediction.results[0].predictions;

        const counts = {};
        preds.forEach((p) => {
            counts[p.class] = (counts[p.class] || 0) + 1;
        });

        const total = preds.length;
        const labels = Object.keys(counts);
        const percentages = labels.map((cls) => ((counts[cls] / total) * 100).toFixed(2));

        return {
            labels,
            datasets: [{ data: percentages.map((p) => parseFloat(p)) }],
        };
    };

    const renderPrediction = () => {
        if (!prediction?.results) return null;
        const result = prediction.results[0];

        if (result.predictions) {
            const groupedPredictions = {};
            result.predictions.forEach((pred) => {
                if (!groupedPredictions[pred.class] || pred.confidence > groupedPredictions[pred.class].confidence) {
                    groupedPredictions[pred.class] = pred;
                }
            });

            return Object.values(groupedPredictions).map((pred, idx) => (
                <View key={idx} style={styles.predictionItem}>
                    <Text style={styles.resultText}>
                        Class: <Text style={styles.bold}>{pred.class}</Text>
                    </Text>
                    <Text style={styles.resultText}>
                        Confidence: {(pred.confidence * 100).toFixed(2)}%
                    </Text>
                    <ConfidenceBar confidence={pred.confidence} />
                </View>
            ));
        }

        return <Text>No prediction available</Text>;
    };

    return (
        <View style={styles.mainContainer}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <Text style={styles.title}>Tomato Ripeness Detection</Text>
                <View style={styles.infoBox}>
                    <Text style={styles.subtitle}>Know Your Tomatoes</Text>
                    <Text style={styles.sectionTitle}>Upload an Image for Ripeness Detection</Text>

                    <Text style={styles.bullet}>
                        {"\u2022"} Ever unsure if the tomato at the store is at its peak ripeness? Wondering if your homegrown tomatoes are ready to be picked? Fear not! Our AI-powered tool takes the mystery out of tomato freshness. Simply upload an image of your tomato, and we'll analyze its color, texture, and other visual cues to determine its ripeness stage.
                    </Text>

                    <Text style={styles.sectionTitle}>Our system identifies tomatoes based on the following categories:</Text>

                    <Text style={styles.numbered}>
                        1. <Text style={styles.bold}>Tomato Ripe:</Text> Vibrant red, slightly soft but firm, no blemishes.
                    </Text>
                    <Text style={styles.numbered}>
                        2. <Text style={styles.bold}>Tomato Half-Ripe:</Text> Red with some green patches, slightly tart flavor.
                    </Text>
                    <Text style={styles.numbered}>
                        3. <Text style={styles.bold}>Tomato Unripe:</Text> Mostly green, not ready yet but usable for cooking.
                    </Text>
                    <Text style={styles.numbered}>
                        4. <Text style={styles.bold}>Tomato Overripe:</Text> Deep red, soft, may have wrinkles; best for sauces.
                    </Text>
                    <Text style={styles.numbered}>
                        5. <Text style={styles.bold}>Tomato Rotten:</Text> Very soft, mushy, mold/discoloration present.
                    </Text>

                    <Text style={styles.note}>Let our tool be your guide to enjoying tomatoes at their finest!</Text>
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

                {/* Analyze Button */}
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

                {prediction && (
                    <View style={styles.result}>
                        <Text style={styles.resultTitle}>Prediction Result:</Text>
                        {prediction?.results?.[0]?.image_with_bboxes_url && (
                            <Image
                                source={{ uri: prediction.results[0].image_with_bboxes_url }}
                                style={styles.analyzedImage}
                                resizeMode="contain"
                            />
                        )}
                        {renderPrediction()}

                        {/* Responsive Bar Chart */}
                        {getChartData() && (
                            <View
                                style={styles.chartContainer}
                                onLayout={e => setChartWidth(e.nativeEvent.layout.width)}
                            >
                                <Text style={{ fontWeight: "bold", marginBottom: 10 }}>Class Distribution (%)</Text>
                                {chartWidth > 0 && (
                                    <BarChart
                                        data={getChartData()}
                                        width={chartWidth}
                                        height={220}
                                        yAxisSuffix="%"
                                        fromZero
                                        chartConfig={{
                                            backgroundColor: "#ffffff",
                                            backgroundGradientFrom: "#ffffff",
                                            backgroundGradientTo: "#ffffff",
                                            decimalPlaces: 2,
                                            color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
                                            labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                                        }}
                                        style={{ borderRadius: 16 }}
                                    />
                                )}
                            </View>
                        )}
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
        backgroundColor: "#f9f9f9"
    },
    scrollContent: {
        flexGrow: 1,
        padding: 20,
        alignItems: "center"
    },
    infoBox: {
        width: "100%",
        backgroundColor: "#fff",
        padding: 15,
        borderRadius: 10,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: "#ddd"
    },
    title: {
        fontSize: 24,
        fontWeight: "bold",
        marginBottom: 5,
        color: "#4CAF50",
        textAlign: "center"
    },
    subtitle: {
        fontSize: 18,
        fontWeight: "600",
        marginBottom: 8,
        textAlign: "center",
        color: "#555"
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "bold",
        marginTop: 15,
        marginBottom: 6,
        textAlign: "center"
    },
    bullet: {
        fontSize: 14,
        color: "#444",
        marginBottom: 8,
        lineHeight: 20,
        textAlign: "left"
    },
    numbered: {
        fontSize: 14,
        color: "#444",
        marginBottom: 8,
        lineHeight: 20,
        textAlign: "left"
    },
    note: {
        fontSize: 14,
        fontStyle: "italic",
        color: "#666",
        marginTop: 10,
        marginBottom: 20,
        textAlign: "center"
    },
    uploadSection: {
        marginBottom: 20,
        alignItems: "center",
        width: "100%"
    },
    uploadTitle: {
        fontSize: 16,
        fontWeight: "bold",
        marginBottom: 10,
        textAlign: "center"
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
        alignItems: "center",
        marginBottom: 20,
        width: "100%",
        flexDirection: "row",      // ⬅️ makes them side by side
        justifyContent: "center",  // ⬅️ center horizontally
    },
    analyzeButton: {
        backgroundColor: "#007AFF",
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 8,
        alignItems: "center",
        justifyContent: "center",
        width: 150,                // ⬅️ fixed size like Mango/Banana
        marginHorizontal: 5,       // ⬅️ spacing between buttons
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
        color: "#333"
    },
    analyzedImage: {
        width: "100%",
        height: 250,
        marginVertical: 10,
        borderRadius: 10
    },
    predictionItem: {
        marginBottom: 15
    },
    bold: {
        fontWeight: "bold"
    },
    progressBarContainer: {
        height: 10,
        width: "100%",
        backgroundColor: "#eee",
        borderRadius: 5,
        overflow: "hidden",
        marginTop: 5
    },
    progressBar: {
        height: "100%",
        backgroundColor: "#4CAF50"
    },
    bottomPadding: {
        height: 40
    },
    chartContainer: {
        width: "100%",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 0,
        marginTop: 20,
    },
});

export default TomatoPage;
