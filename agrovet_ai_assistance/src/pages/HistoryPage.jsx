import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  Platform,
  Alert,
  TouchableOpacity,
  Modal,
  FlatList,
  TouchableWithoutFeedback,
  Dimensions,
} from "react-native";

import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
// ✅ Mobile-safe file system import
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
// Excel handling
import * as XLSX from "xlsx-js-style";
// Chart library
import { BarChart, LineChart, PieChart } from "react-native-chart-kit";
// App config
import { BASE_URL } from "../config/config";

// ✅ Web-only import for downloading Excel
let saveAs;
if (Platform.OS === "web") {
  // eslint-disable-next-line global-require
  saveAs = require("file-saver").saveAs;
}

// ---- Formatter function (for UI only) ----
const formatPredictionDetails = (activity) => {
  const { model, results } = activity.details;
  const time = new Date(activity.timestamp).toLocaleString();

  if (model === "Soil Nutrition") {
    return results.map((r, i) => (
      <View key={i} style={{ marginBottom: 6 }}>
        <Text style={styles.timestamp}>{time}</Text>
        <Text>
          {r.classifier_prediction} ({Math.round(r.confidence * 100)}%)
        </Text>
        <Text>Value: {r.regression_prediction.toFixed(2)}</Text>
      </View>
    ));
  }

  if (results[0]?.predicted_class) {
    return results.map((r, i) => (
      <View key={i} style={{ marginBottom: 6 }}>
        <Text style={styles.timestamp}>{time}</Text>
        <Text>
          {r.predicted_class} ({Math.round(r.confidence * 100)}%)
        </Text>
      </View>
    ));
  }

  if (results[0]?.predictions) {
    const counts = {};
    results[0].predictions.forEach((p) => {
      counts[p.class] = (counts[p.class] || 0) + 1;
    });

    return (
      <View style={{ marginBottom: 6 }}>
        <Text style={styles.timestamp}>{time}</Text>
        {Object.entries(counts).map(([cls, count]) => (
          <Text key={cls}>
            {cls}: {count}
          </Text>
        ))}
      </View>
    );
  }

  return (
    <View>
      <Text style={styles.timestamp}>{time}</Text>
      <Text>Unsupported prediction type</Text>
    </View>
  );
};

// Custom Bar Chart with labels at bottom
const CustomBarChart = ({ data, chartConfig, width, height, style, onDataPointClick }) => {
  const barWidth = width / data.labels.length * 0.7; // Same as barPercentage
  const spacing = (width / data.labels.length - barWidth) / 2;
  
  return (
    <View>
      <BarChart
        data={data}
        width={width}
        height={height}
        chartConfig={chartConfig}
        style={style}
        yAxisLabel=""
        verticalLabelRotation={Platform.OS === "web" ? 45 : 35}
        showBarTops={false}
        fromZero={true}
        onDataPointClick={onDataPointClick}
      />
      {/* Custom labels for bar values at bottom */}
      <View style={styles.barLabelsContainer}>
        {data.datasets[0].data.map((value, index) => (
          <View 
            key={index} 
            style={[
              styles.barLabelWrapper,
              { 
                left: (index * (width / data.labels.length)) + spacing,
                width: barWidth
              }
            ]}
          >
            <Text style={styles.barLabelText}>{value}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const HistoryPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [selectedUser, setSelectedUser] = useState("all");
  const [showUserModal, setShowUserModal] = useState(false);
  const [selectedUserName, setSelectedUserName] = useState("All Users");
  const [users, setUsers] = useState([]);
  
  // New states for chart functionality
  const [showChartModal, setShowChartModal] = useState(false);
  const [showChartTypeModal, setShowChartTypeModal] = useState(false);
  const [selectedChartType, setSelectedChartType] = useState("bar");
  const [chartData, setChartData] = useState(null);
  const [screenWidth, setScreenWidth] = useState(Dimensions.get("window").width);
  const [tooltipData, setTooltipData] = useState(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    checkUserRoleAndFetch();
    
    // Handle screen rotation/resize
    const subscription = Dimensions.addEventListener("change", ({ window }) => {
      setScreenWidth(window.width);
    });

    return () => subscription?.remove();
  }, []);

  const checkUserRoleAndFetch = async () => {
    try {
      const storedRole = await AsyncStorage.getItem("role");
      if (storedRole?.toLowerCase() === "admin" || storedRole === "1") {
        setIsAdmin(true);
      }
      await fetchLogs();
    } catch (err) {
      console.error("❌ Error checking role:", err);
      await fetchLogs();
    }
  };

  const fetchLogs = async () => {
    try {
      const token = await AsyncStorage.getItem("accessToken");
      if (!token) {
        Alert.alert("Error", "No token found. Please log in again.");
        setLoading(false);
        return;
      }

      let allLogs = [];
      let nextUrl = `${BASE_URL}/api/activity-log/`;

      while (nextUrl) {
        const res = await axios.get(nextUrl, {
          headers: { Authorization: `Bearer ${token}` },
        });
        allLogs = [...allLogs, ...(res.data.results || [])];
        nextUrl = res.data.next;
      }

      setLogs(allLogs);
      
      // Extract unique users from logs
      const uniqueUsersMap = new Map();
      allLogs.forEach((log) => {
        if (log.user_id && !uniqueUsersMap.has(log.user_id)) {
          uniqueUsersMap.set(log.user_id, {
            id: log.user_id,
            name: log.name || `User ${log.user_id}`,
          });
        }
      });
      
      setUsers(Array.from(uniqueUsersMap.values()));
    } catch (err) {
      console.error("❌ Error fetching logs:", err);
      Alert.alert("Error", "Failed to fetch history.");
    } finally {
      setLoading(false);
    }
  };

  // 👉 Filter logs based on selected user
  const filteredLogs = selectedUser === "all" 
    ? logs 
    : logs.filter((log) => log.user_id === Number(selectedUser));

  // 👉 Count login activities
  const loginCount = filteredLogs.filter(
    (log) => log.activity_type === "login"
  ).length;

  // 👉 Get prediction logs
  const predictionLogs = filteredLogs.filter(
    (log) => log.activity_type === "prediction"
  );

  const handleUserSelect = (userId, userName) => {
    setSelectedUser(userId);
    setSelectedUserName(userName);
    setShowUserModal(false);
  };

  // 👉 Prepare chart data for different chart types
  const prepareChartData = () => {
    // Count predictions by model type
    const modelCounts = {};
    predictionLogs.forEach((log) => {
      const model = log.details?.model || "Unknown Model";
      modelCounts[model] = (modelCounts[model] || 0) + 1;
    });

    const models = Object.keys(modelCounts);
    const counts = Object.values(modelCounts);

    if (models.length === 0) {
      return null;
    }

    // Different colors for each section
    const colors = [
      "#4CAF50", "#2196F3", "#FF9800", "#9C27B0", "#F44336", 
      "#00BCD4", "#FFEB3B", "#795548", "#607D8B", "#E91E63",
      "#3F51B5", "#009688", "#FF5722", "#673AB7", "#CDDC39"
    ];

    // For Bar and Line charts
    const chartData = {
      labels: models,
      datasets: [
        {
          data: counts,
        },
      ],
      barColors: models.map((_, index) => colors[index % colors.length]),
    };

    return {
      bar: chartData,
      line: chartData,
    };
  };

  // 👉 Calculate chart width based on data and screen size
  const getChartWidth = () => {
    if (!chartData) return Math.min(screenWidth - 80, 500);
    const minWidth = 300;
    const maxWidth = Platform.OS === "web" ? 1000 : Math.min(screenWidth - 80, 500);
    
    // Simplified - only bar and line charts remain
    const baseWidth = chartData.bar.labels.length * (Platform.OS === "web" ? 150 : 120);
    
    const calculatedWidth = Math.max(minWidth, Math.min(baseWidth, maxWidth));
    return calculatedWidth + (Platform.OS === "web" ? 100 : 60);
  };

  // 👉 Chart configs for different chart types
  const getChartConfig = () => {
    const baseConfig = {
      backgroundColor: "#ffffff",
      backgroundGradientFrom: "#ffffff",
      backgroundGradientTo: "#ffffff",
      decimalPlaces: 0,
      labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
      style: {
        borderRadius: 16,
      },
      propsForLabels: {
        fontSize: Platform.OS === "web" ? 11 : 10,
      },
    };

    switch (selectedChartType) {
      case "bar":
        return {
          ...baseConfig,
          color: (opacity = 1, index) => {
            if (chartData && chartData.bar.barColors && chartData.bar.barColors[index]) {
              return chartData.bar.barColors[index];
            }
            return `rgba(76, 175, 80, ${opacity})`;
          },
          barPercentage: 0.7,
          fillShadowGradient: true,
          fillShadowGradientOpacity: 0.8,
          propsForLabels: {
            ...baseConfig.propsForLabels,
            dy: Platform.OS === "web" ? 40 : 30,
            dx: Platform.OS === "web" ? 0 : -5,
          },
        };
      case "line":
        return {
          ...baseConfig,
          color: (opacity = 1) => `rgba(33, 150, 243, ${opacity})`,
          strokeWidth: 3,
          propsForLabels: {
            ...baseConfig.propsForLabels,
            dy: Platform.OS === "web" ? 40 : 30,
            dx: Platform.OS === "web" ? 0 : -5,
          },
        };
      default:
        return baseConfig;
    }
  };

  // 👉 Custom tooltip component
  const CustomTooltip = () => {
    if (!tooltipData) return null;

    return (
      <View style={[
        styles.tooltip,
        Platform.OS === "web" ? styles.tooltipWeb : styles.tooltipMobile,
        { left: tooltipPosition.x, top: tooltipPosition.y }
      ]}>
        <Text style={styles.tooltipText}>
          {tooltipData.label}: {tooltipData.value} predictions
        </Text>
      </View>
    );
  };

  // 👉 Handle chart data point press
  const handleDataPointClick = (data) => {
    if (chartData) {
      let label, value;
      
      switch (selectedChartType) {
        case "bar":
        case "line":
          label = chartData[selectedChartType].labels[data.index];
          value = chartData[selectedChartType].datasets[0].data[data.index];
          break;
        default:
          return;
      }
      
      // Set tooltip position based on platform and click position
      if (Platform.OS === "web" && data.x && data.y) {
        setTooltipPosition({ x: data.x - 60, y: data.y - 40 });
      } else {
        setTooltipPosition({ x: screenWidth / 2 - 80, y: 20 });
      }
      
      setTooltipData({ label, value });
      
      // Auto-hide tooltip after 3 seconds
      setTimeout(() => {
        setTooltipData(null);
      }, 3000);
    }
  };

  // 👉 Render different chart types
  const renderChart = () => {
    const data = prepareChartData();
    if (!data) return null;

    const chartWidth = getChartWidth();
    const chartHeight = 450; // Simplified since pie chart is removed

    // Common chart props
    const commonProps = {
      width: chartWidth,
      height: chartHeight,
      chartConfig: getChartConfig(),
      style: {
        marginVertical: 8,
        borderRadius: 16,
        marginRight: Platform.OS === "web" ? 80 : 50,
        marginBottom: 80,
      },
      fromZero: true,
    };

    switch (selectedChartType) {
      case "bar":
        return (
          <View>
            <CustomBarChart
              data={data.bar}
              width={chartWidth}
              height={chartHeight}
              chartConfig={getChartConfig()}
              style={commonProps.style}
              onDataPointClick={handleDataPointClick}
            />
            <CustomTooltip />
          </View>
        );
      
      case "line":
        return (
          <View>
            <LineChart
              {...commonProps}
              data={data.line}
              yAxisLabel=""
              verticalLabelRotation={Platform.OS === "web" ? 45 : 35}
              onDataPointClick={handleDataPointClick}
            />
            <CustomTooltip />
          </View>
        );
      
      default:
        return null;
    }
  };

  // 👉 Show chart type selection modal
  const handleShowChart = () => {
    const data = prepareChartData();
    if (!data) {
      Alert.alert("No Data", "No prediction data available to show chart.");
      return;
    }
    setChartData(data);
    setShowChartTypeModal(true);
  };

  // 👉 Handle chart type selection
  const handleChartTypeSelect = (type) => {
    // Don't allow pie chart selection on mobile
    if (Platform.OS !== "web" && type === "pie") {
      Alert.alert("Not Available", "Pie chart is only available on web version.");
      return;
    }
    
    setSelectedChartType(type);
    setShowChartTypeModal(false);
    setShowChartModal(true);
    setTooltipData(null); // Reset tooltip when changing chart type
  };

  // 👉 Handle closing chart modal - go back to chart type selection
  const handleCloseChartModal = () => {
    setShowChartModal(false);
    setShowChartTypeModal(true);
  };

  // 👉 Chart type options - Remove progress chart for both, conditionally show pie chart
  const chartTypes = [
    { key: "bar", label: "Bar Chart", icon: "bar-chart" },
    // ...(Platform.OS === "web" ? [{ key: "pie", label: "Pie Chart", icon: "pie-chart" }] : []),
    { key: "line", label: "Line Chart", icon: "trending-up" },
  ];

  // 👉 Export to Excel
  const handleExportToExcel = async () => {
    try {
      if (filteredLogs.length === 0) {
        Alert.alert("No Data", "No history available to export.");
        return;
      }
      // Convert logs into worksheet rows
      const data = filteredLogs.map((log) => ({
        Timestamp: new Date(log.timestamp).toLocaleString(),
        User: log.name || `User ${log.user_id}`,
        Activity: log.activity_type,
        Model: log.details?.model || "-",
        Results: JSON.stringify(log.details?.results || {}),
      }));

      // Create worksheet & workbook
      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "History");

      if (Platform.OS === "web") {
        // 📂 Web download using Blob
        const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
        const blob = new Blob([wbout], { type: "application/octet-stream" });
        saveAs(blob, "history.xlsx");
      } else {
        // 📱 Mobile export using new File API
        const wbout = XLSX.write(wb, { type: "base64", bookType: "xlsx" });
        const fileUri = FileSystem.cacheDirectory + "history.xlsx";

        await FileSystem.writeAsStringAsync(fileUri, wbout, { encoding: FileSystem.EncodingType.Base64 });

        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(fileUri);
        } else {
          Alert.alert("Exported", "File saved at: " + fileUri);
        }
      }
    } catch (err) {
      console.error("❌ Error exporting Excel:", err);
      Alert.alert("Error", "Failed to export Excel file.");
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* 🔝 Admin dropdown - Only show for admin users */}
      {isAdmin && (
        <View style={styles.dropdownWrapper}>
          <Text style={styles.dropdownLabel}>Filter by User:</Text>
          <TouchableOpacity
            style={styles.userSelector}
            onPress={() => setShowUserModal(true)}
          >
            <Text style={styles.selectedUserText}>{selectedUserName}</Text>
            <Ionicons name="chevron-down" size={20} color="#555" />
          </TouchableOpacity>
        </View>
      )}

      {/* 📂 Action Buttons - Only show if there are logs - MOVED TO TOP */}
      {filteredLogs.length > 0 && (
        <View style={styles.buttonsContainer}>
          {/* Export to Excel Button */}
          <TouchableOpacity style={styles.exportBtn} onPress={handleExportToExcel}>
            <Ionicons name="download-outline" size={20} color="#fff" />
            <Text style={styles.exportBtnText}>Export to Excel</Text>
          </TouchableOpacity>

          {/* Show Chart Button */}
          <TouchableOpacity style={styles.chartBtn} onPress={handleShowChart}>
            <Ionicons name="bar-chart-outline" size={20} color="#fff" />
            <Text style={styles.chartBtnText}>Show Chart</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Logs */}
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
      >
        {/* Show login count if there are login activities */}
        {loginCount > 0 && (
          <View style={styles.card}>
            <Text style={styles.heading}>LOGIN ({loginCount})</Text>
          </View>
        )}

        {/* Show prediction logs */}
        {predictionLogs.map((activity, index) => (
          <View key={index} style={styles.card}>
            <Text style={styles.heading}>
              PREDICTION ({activity.details.model})
            </Text>
            {formatPredictionDetails(activity)}
          </View>
        ))}

        {/* Show message if no logs found */}
        {filteredLogs.length === 0 && (
          <View style={styles.card}>
            <Text style={styles.heading}>No activity history found</Text>
            <Text>There are no logs available for the selected user.</Text>
          </View>
        )}
      </ScrollView>

      {/* User Modal - Only for admin users */}
      {isAdmin && (
        <Modal
          visible={showUserModal}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setShowUserModal(false)}
        >
          <TouchableWithoutFeedback onPress={() => setShowUserModal(false)}>
            <View style={styles.modalOverlay}>
              <TouchableWithoutFeedback>
                <View style={styles.modalContent}>
                  <Text style={styles.modalTitle}>Select User</Text>
                  <FlatList
                    data={[{ id: "all", name: "All Users" }, ...users]}
                    keyExtractor={(item) => String(item.id)}
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        style={[
                          styles.userItem,
                          selectedUser === String(item.id) &&
                          styles.selectedUserItem,
                        ]}
                        onPress={() =>
                          handleUserSelect(String(item.id), item.name)
                        }
                      >
                        <Text style={styles.userItemText}>{item.name}</Text>
                        {selectedUser === String(item.id) && (
                          <Ionicons name="checkmark" size={20} color="#4CAF50" />
                        )}
                      </TouchableOpacity>
                    )}
                    style={styles.userList}
                  />
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </Modal>
      )}

      {/* Chart Type Selection Modal */}
      <Modal
        visible={showChartTypeModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowChartTypeModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.chartTypeModalContent}>
            <View style={styles.chartHeader}>
              <Text style={styles.chartTitle}>Select Chart Type</Text>
              <TouchableOpacity 
                onPress={() => setShowChartTypeModal(false)}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.chartTypeGrid}>
              {chartTypes.map((chartType) => (
                <TouchableOpacity
                  key={chartType.key}
                  style={styles.chartTypeButton}
                  onPress={() => handleChartTypeSelect(chartType.key)}
                >
                  <Ionicons 
                    name={chartType.icon} 
                    size={32} 
                    color="#2196F3" 
                  />
                  <Text style={styles.chartTypeLabel}>{chartType.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      {/* Chart Display Modal */}
      <Modal
        visible={showChartModal}
        transparent={true}
        animationType="slide"
        onRequestClose={handleCloseChartModal}
        >
        <View style={styles.chartModalOverlay}>
          <View style={styles.chartModalContent}>
            <View style={styles.chartHeader}>
              <Text style={styles.chartTitle}>
                {selectedChartType.charAt(0).toUpperCase() + selectedChartType.slice(1)} Chart - Prediction Statistics
              </Text>
              <TouchableOpacity 
                onPress={handleCloseChartModal}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            
            {chartData && (
              <View style={styles.chartWrapper}>
                <ScrollView 
                  style={styles.chartScrollView}
                  contentContainerStyle={[
                    styles.chartScrollContent,
                    selectedChartType === "pie" 
                      ? styles.centerContent 
                      : styles.leftContent
                  ]}
                  horizontal={true}
                  showsHorizontalScrollIndicator={true}
                >
                  <View style={[
                    styles.chartContainer,
                    selectedChartType === "bar" || selectedChartType === "line" 
                      ? styles.barLineChartContainer 
                      : null
                  ]}>
                    {renderChart()}
                  </View>
                </ScrollView>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#f8f9fa" 
  },
  scrollView: { 
    flex: 1,
    padding: 12 
  },
  scrollContent: {
    paddingBottom: 30,
  },
  card: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  heading: { 
    fontWeight: "bold", 
    fontSize: 16, 
    marginBottom: 6 
  },
  timestamp: { 
    color: "red", 
    marginBottom: 2 
  },
  center: { 
    flex: 1, 
    justifyContent: "center", 
    alignItems: "center" 
  },
  dropdownWrapper: {
    padding: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  dropdownLabel: {
    marginBottom: 8,
    fontWeight: "bold",
    fontSize: 16,
    color: "#333",
  },
  userSelector: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    backgroundColor: "#f9f9f9",
  },
  selectedUserText: { 
    fontSize: 16, 
    color: "#333" 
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
    borderRadius: 12,
    width: "100%",
    maxWidth: 400,
    maxHeight: "80%",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    backgroundColor: "#f8f9fa",
  },
  userList: { 
    maxHeight: 300 
  },
  userItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  selectedUserItem: { 
    backgroundColor: "#f0f7ff" 
  },
  userItemText: { 
    fontSize: 16, 
    color: "#333" 
  },

  // Buttons container
  buttonsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
    gap: 12,
  },
  
  exportBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#4CAF50",
    padding: 12,
    borderRadius: 8,
    justifyContent: "center",
    flex: 1,
    minWidth: 0,
  },
  exportBtnText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
    marginLeft: 6,
  },

  chartBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2196F3",
    padding: 12,
    borderRadius: 8,
    justifyContent: "center",
    flex: 1,
    minWidth: 0,
  },
  chartBtnText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
    marginLeft: 6,
  },

  // Chart Type Selection Modal
  chartTypeModalContent: {
    backgroundColor: "white",
    borderRadius: 16,
    width: "90%",
    maxWidth: 400,
    maxHeight: "70%",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  
  chartTypeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-around",
    padding: 20,
  },
  
  chartTypeButton: {
    alignItems: "center",
    justifyContent: "center",
    width: 120,
    height: 100,
    margin: 10,
    padding: 15,
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  
  chartTypeLabel: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
    textAlign: "center",
  },

  // Chart Display Modal
  chartModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  chartModalContent: {
    backgroundColor: "white",
    borderRadius: 16,
    width: "95%",
    maxWidth: Platform.OS === "web" ? 1200 : "95%",
    maxHeight: "90%",
    height: Platform.OS === "web" ? 650 : 600,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  chartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    backgroundColor: "#f8f9fa",
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  closeButton: {
    padding: 4,
  },
  chartWrapper: {
    flex: 1,
    padding: 10,
  },
  chartScrollView: {
    flex: 1,
  },
  chartScrollContent: {
    paddingBottom: 20,
  },
  centerContent: {
    alignItems: "center",
    justifyContent: "center",
  },
  leftContent: {
    alignItems: "flex-start",
    justifyContent: "center",
  },
  chartContainer: {
    padding: 15,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  barLineChartContainer: {
    paddingBottom: 40,
  },
  
  // Bar chart labels - Updated for bottom positioning
  barLabelsContainer: {
    position: 'absolute',
    bottom: Platform.OS === "web" ? -50 : -40, // Position below the bars
    left: 0,
    right: 0,
    flexDirection: 'row',
  },
  barLabelWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    bottom: 0,
  },
  barLabelText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
    textAlign: 'center',
    minWidth: 30,
  },
  
  // Horizontal scroll styles for pie chart
  horizontalScrollView: {
    flex: 1,
    width: '100%',
  },
  // Tooltip styles
  tooltip: {
    position: "absolute",
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    padding: 10,
    borderRadius: 5,
    zIndex: 1000,
    minWidth: 160,
  },
  tooltipWeb: {
    // Position will be set dynamically based on click position
  },
  tooltipMobile: {
    alignSelf: "center",
  },
  tooltipText: {
    color: "white",
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
  },
});

export default HistoryPage;
// ------// --------------------------------25/09/2025 Today's edit.