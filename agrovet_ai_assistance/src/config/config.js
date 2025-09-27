import { Platform } from "react-native";

export const BASE_URL =
  Platform.OS === "web"
    ? "http://127.0.0.1:8000"
    : "http://172.31.99.116:8000"; // office wifi
    // : "http://192.168.1.31:8000"; //pg wifi
