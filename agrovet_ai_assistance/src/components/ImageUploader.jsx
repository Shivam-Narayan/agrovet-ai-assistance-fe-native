import React, { useState } from "react";
import { View, Text, TouchableOpacity, Image, Alert, Platform, StyleSheet } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import Webcam from "react-webcam";

const ImageUploader = ({ onImageSelected }) => {
  const [image, setImage] = useState(null);
  const [showWebcam, setShowWebcam] = useState(false);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
      onImageSelected(result.assets[0].uri);
    }
  };

  const takePhotoMobile = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission required", "Camera access is needed to take photos");
      return;
    }

    let result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
      onImageSelected(result.assets[0].uri);
    }
  };

  const captureWebPhoto = (webcamRef) => {
    const imageSrc = webcamRef.current.getScreenshot();
    setImage(imageSrc);
    onImageSelected(imageSrc);
    setShowWebcam(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Choose Image Source:</Text>

      <View style={styles.row}>
        {/* Gallery */}
        <TouchableOpacity style={styles.button} onPress={pickImage}>
          <Ionicons name="image-outline" size={20} color="#fff" />
          <Text style={styles.text}>Gallery</Text>
        </TouchableOpacity>

        {/* Camera */}
        {Platform.OS === "web" ? (
          <TouchableOpacity style={styles.button} onPress={() => setShowWebcam(true)}>
            <Ionicons name="camera-outline" size={20} color="#fff" />
            <Text style={styles.text}>Webcam</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.button} onPress={takePhotoMobile}>
            <Ionicons name="camera-outline" size={20} color="#fff" />
            <Text style={styles.text}>Camera</Text>
          </TouchableOpacity>
        )}
      </View>

      {showWebcam && Platform.OS === "web" && (
        <Webcam
          audio={false}
          screenshotFormat="image/jpeg"
          style={{ width: 300, height: 220, marginTop: 10 }}
        >
          {({ getScreenshot }) => (
            <TouchableOpacity
              style={styles.captureButton}
              onPress={() => captureWebPhoto({ current: { getScreenshot } })}
            >
              <Text style={{ color: "#fff", fontWeight: "bold" }}>Capture</Text>
            </TouchableOpacity>
          )}
        </Webcam>
      )}

      {image && <Image source={{ uri: image }} style={styles.preview} />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginVertical: 10, width: "100%", alignItems: "center" },
  label: { fontWeight: "bold", marginBottom: 10 },
  row: { flexDirection: "row", justifyContent: "space-between", width: "100%" },
  button: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#007AFF",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 5,
  },
  text: { color: "#fff", marginLeft: 6, fontWeight: "bold" },
  preview: { width: 220, height: 220, marginTop: 10, borderRadius: 10 },
  captureButton: {
    backgroundColor: "red",
    padding: 10,
    borderRadius: 8,
    alignSelf: "center",
    marginTop: 10,
  },
});

export default ImageUploader;
