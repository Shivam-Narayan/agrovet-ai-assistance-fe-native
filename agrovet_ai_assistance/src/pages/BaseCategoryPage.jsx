// src/pages/BaseCategoryPage.jsx (optional helper component)
import React from "react";
import { View, Text, StyleSheet } from "react-native";

const BaseCategoryPage = ({ children, title }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f9f9f9",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#4CAF50",
    textAlign: "center",
  },
});

export default BaseCategoryPage;