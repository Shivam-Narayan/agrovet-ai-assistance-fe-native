// src/pages/MangoPage.jsx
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
    Dimensions,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { BarChart } from "react-native-chart-kit";
import WebCamera from "../components/WebCamera"; // Adjust path if needed
import { BASE_URL } from "../config/config";

const screenWidth = Dimensions.get("window").width;

const MangoPage = ({ navigation }) => {
    const [image, setImage] = useState(null);
    const [prediction, setPrediction] = useState(null);
    const [loading, setLoading] = useState(false);
    const [chartWidth, setChartWidth] = useState(0); // Add chartWidth state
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
            const url = `${BASE_URL}/api/predict/?model_name=${encodeURIComponent("mango")}`;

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

        if (result.predictions) {
            const groupedPredictions = {};
            result.predictions.forEach((pred) => {
                if (
                    !groupedPredictions[pred.class] ||
                    pred.confidence > groupedPredictions[pred.class].confidence
                ) {
                    groupedPredictions[pred.class] = pred;
                }
            });

            return Object.values(groupedPredictions).map((pred, idx) => (
                <View key={idx} style={styles.predictionItem}>
                    <Text style={styles.resultText}>
                        Ripeness: <Text style={styles.bold}>{pred.class}</Text>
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

    const renderChart = () => {
        if (!prediction?.results?.[0]?.predictions) return null;
        const preds = prediction.results[0].predictions;

        // Count occurrences per class
        const counts = {};
        preds.forEach((p) => {
            counts[p.class] = (counts[p.class] || 0) + 1;
        });

        const total = preds.length;
        if (total === 0) return null;

        const labels = Object.keys(counts);
        const percentages = labels.map((cls) => ((counts[cls] / total) * 100).toFixed(2));

        return (
            <View
                style={{ marginVertical: 20, width: "100%", alignItems: "center" }}
                onLayout={e => setChartWidth(e.nativeEvent.layout.width)}
            >
                <Text style={styles.chartTitle}>Detected Classes (%)</Text>
                {chartWidth > 0 && (
                    <BarChart
                        data={{
                            labels,
                            datasets: [{ data: percentages.map(Number) }],
                        }}
                        width={chartWidth}
                        height={220}
                        fromZero
                        yAxisSuffix="%"
                        chartConfig={{
                            backgroundColor: "#f4f4f4",
                            backgroundGradientFrom: "#f4f4f4",
                            backgroundGradientTo: "#f4f4f4",
                            decimalPlaces: 2,
                            color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
                            labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                            style: { borderRadius: 10 },
                        }}
                        style={{ marginVertical: 8, borderRadius: 10 }}
                    />
                )}
            </View>
        );
    };

    return (
        <View style={styles.mainContainer}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={true}
            >
                <Text style={styles.title}>Mango Ripeness Detection</Text>

                <View style={styles.infoBox}>
                    <Text style={styles.sectionTitle}>
                        Mango Magic: Unlocking Flavor with Ripeness Detection
                    </Text>
                    <Text style={styles.paragraph}>
                        • Picking a perfectly ripe mango can be tricky. But worry no more! Our
                        user-friendly tool takes the guesswork out of mango selection.
                    </Text>
                    <Text style={styles.paragraph}>
                        • Upload an image of your mango, and we'll analyze its visual
                        characteristics to determine its ripeness stage.
                    </Text>
                    <Text style={styles.sectionSubtitle}>
                        Our system identifies mangoes based on the following categories:
                    </Text>
                    <Text style={styles.bullet}>
                        • <Text style={styles.bold}>Ripe:</Text> Slight give, sweet fragrance,
                        vibrant yellow/orange color.
                    </Text>
                    <Text style={styles.bullet}>
                        • <Text style={styles.bold}>Partially Ripe:</Text> Slightly firm, mix of
                        green and yellow/orange.
                    </Text>
                    <Text style={styles.bullet}>
                        • <Text style={styles.bold}>Unripe:</Text> Mostly green, firm, best for
                        pickling or chutneys.
                    </Text>
                    <Text style={styles.bullet}>
                        • <Text style={styles.bold}>Early Ripe:</Text> Some yellow/orange patches
                        but still too firm.
                    </Text>
                    <Text style={styles.paragraph}>
                        Let our tool be your guide to choosing mangoes at their finest!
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
                        {renderChart()}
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
    title: {
        fontSize: 24,
        fontWeight: "bold",
        marginBottom: 5,
        color: "#4CAF50",
        textAlign: "center",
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
    sectionTitle: {
        fontSize: 18,
        fontWeight: "bold",
        marginBottom: 10,
        color: "#333",
        textAlign: "center"
    },
    sectionSubtitle: {
        fontSize: 16,
        fontWeight: "600",
        marginTop: 10,
        marginBottom: 8,
        textAlign: "left"
    },
    paragraph: {
        fontSize: 14,
        color: "#444",
        marginBottom: 8,
        lineHeight: 20,
        textAlign: "left"
    },
    bullet: {
        fontSize: 14,
        color: "#444",
        marginBottom: 5,
        lineHeight: 20,
        textAlign: "left"
    },
    bold: {
        fontWeight: "bold"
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
        flexDirection: "row",
        justifyContent: "center"
    },
    analyzeButton: {
        backgroundColor: "#007AFF",
        paddingVertical: 12,
        paddingHorizontal: 20,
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
    chartTitle: {
        fontSize: 16,
        fontWeight: "bold",
        marginVertical: 10,
        textAlign: "center"
    },
    chart: {
        borderRadius: 10,
        marginVertical: 8
    },
    bottomPadding: {
        height: 40
    }
});

export default MangoPage;
