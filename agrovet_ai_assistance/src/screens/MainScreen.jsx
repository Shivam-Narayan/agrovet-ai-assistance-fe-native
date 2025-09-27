// src/screens/MainScreen.jsx
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  useWindowDimensions,
  Image as RNImage, // use alias so we can call resolveAssetSource
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

//
// CONFIG: change these to increase image height
//
const DESKTOP_IMAGE_HEIGHT = 360; // increase this to make image taller on large screens/web
const MOBILE_MAX_HEIGHT = 420; // caps mobile height (prevents extremely tall images)
const MOBILE_FORCE_HEIGHT = null; // set to a number (e.g. 260) to force mobile height instead of using aspectRatio

const MainScreen = () => {
  const { width } = useWindowDimensions();
  const isLargeScreen = width >= 900;

  // Local asset
  const imageSource = require("../../assets/home_img.png");

  // Safely resolve image's native size to compute aspect ratio.
  // If resolution isn't available (some web setups), fall back to 16:9.
  let aspectRatio = 16 / 9;
  try {
    const resolved = RNImage.resolveAssetSource
      ? RNImage.resolveAssetSource(imageSource)
      : null;
    if (resolved && resolved.width && resolved.height) {
      aspectRatio = resolved.width / resolved.height;
    }
  } catch (e) {
    // ignore - fallback aspectRatio will be used
  }

  // Mobile style: either force height OR use responsive aspectRatio
  const mobileImageStyle = MOBILE_FORCE_HEIGHT
    ? { width: "100%", height: MOBILE_FORCE_HEIGHT }
    : { width: "100%", aspectRatio, height: undefined, maxHeight: MOBILE_MAX_HEIGHT };

  return (
    <View style={styles.mainContainer}>
      <ScrollView
        contentContainerStyle={[
          styles.container,
          isLargeScreen && styles.containerLarge,
        ]}
      >
        <View style={[styles.introBox, isLargeScreen && styles.introBoxLarge]}>
          <Text style={[styles.introTitle, isLargeScreen && styles.introTitleLarge]}>
            Grow with Confidence: Introducing AI Personal Assistant for Plant and Soil
          </Text>

          <Text style={[styles.introText, isLargeScreen && styles.introTextLarge]}>
            Ever looked at your garden and wondered, "Is my soil healthy?" or
            "What's that spot on my tomato plant?" Well, wonder no more! We're
            excited to introduce a revolutionary tool that empowers you to become
            an expert in your own backyard.
          </Text>

          {/* Responsive image that works on both mobile and web */}
          <RNImage
            source={imageSource}
            style={[
              styles.homeImage,
              isLargeScreen
                ? { width: "100%", height: DESKTOP_IMAGE_HEIGHT, borderRadius: 14 }
                : mobileImageStyle,
            ]}
            resizeMode="contain"
          />

          <Text style={[styles.introText, isLargeScreen && styles.introTextLarge]}>
            Our user-friendly application takes the guesswork out of plant care,
            providing valuable insights into the soil's health and potential plant
            problems.
          </Text>

          <Text style={[styles.sectionTitle, isLargeScreen && styles.sectionTitleLarge]}>
            Here's how our app helps:
          </Text>

          <Text style={[styles.bullet, isLargeScreen && styles.bulletLarge]}>
            1. <Text style={styles.bold}>Unveiling the Secrets of Your Soil:</Text>{"\n"}
            Soil pH Analysis: Upload a picture of the soil, and our technology
            analyzes its color to determine pH, ingredients, and humidity.
          </Text>

          <Text style={[styles.bullet, isLargeScreen && styles.bulletLarge]}>
            2. <Text style={styles.bold}>Identifying Plant Diseases:</Text>{"\n"}
            Early detection is key! Our app acts as a personal plant doctor,
            identifying diseases in tomatoes, peppers, apple trees, and more.
          </Text>

          <Text style={[styles.bullet, isLargeScreen && styles.bulletLarge]}>
            3. <Text style={styles.bold}>Recognizing Cotton Field Threats:</Text>{"\n"}
            Identify common cotton pests like aphids and bollworms to protect crops.
          </Text>

          <Text style={[styles.bullet, isLargeScreen && styles.bulletLarge]}>
            4. <Text style={styles.bold}>Ensuring Perfectly Ripened Fruit:</Text>{"\n"}
            Know exactly when to pick bananas, tomatoes, and mangoes at peak flavor.
          </Text>

          <Text style={[styles.sectionTitle, isLargeScreen && styles.sectionTitleLarge]}>
            Developed with Cutting-Edge Technology:
          </Text>

          <Text style={[styles.introText, isLargeScreen && styles.introTextLarge]}>
            Our app leverages AI and ML to deliver these incredible features. Models
            trained on massive datasets ensure accurate analysis and reliable results.
          </Text>

          <Text style={[styles.introText, isLargeScreen && styles.introTextLarge]}>
            <Text style={styles.bold}>Technologies:</Text> Hugging Face, YOLO model
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: "#f9f9f9",
  },
  container: {
    padding: 20,
    alignItems: "center",
    minHeight: "100%",
    width: "100%",
    maxWidth: 600, // mobile default
    alignSelf: "center",
  },
  containerLarge: {
    maxWidth: "100%",
    alignItems: "flex-start",
    paddingHorizontal: 60,
  },
  introBox: {
    marginBottom: 20,
    padding: 15,
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  introBoxLarge: {
    padding: 30,
    borderRadius: 14,
  },
  introTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#2E7D32",
  },
  introTitleLarge: {
    fontSize: 24,
    marginBottom: 15,
  },
  introText: {
    fontSize: 14,
    marginBottom: 10,
    color: "#333",
    lineHeight: 20,
  },
  introTextLarge: {
    fontSize: 16,
    lineHeight: 24,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "bold",
    marginTop: 10,
    marginBottom: 6,
    color: "#000",
  },
  sectionTitleLarge: {
    fontSize: 18,
    marginTop: 15,
    marginBottom: 8,
  },
  bullet: {
    fontSize: 14,
    marginBottom: 8,
    color: "#444",
    lineHeight: 20,
  },
  bulletLarge: {
    fontSize: 16,
    marginBottom: 10,
    lineHeight: 24,
  },
  bold: {
    fontWeight: "bold",
  },
  homeImage: {
    width: "100%",
    height: 200, // fallback height (will be overridden by inline styles above)
    borderRadius: 10,
    marginVertical: 10,
  },
});

export default MainScreen;