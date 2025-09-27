import React, { useState } from "react";
import AppNavigator from "./src/navigation/AppNavigator";
import 'react-native-gesture-handler';
import { AuthContext } from "./src/context/AuthContext";

export default function App() {
  const [token, setToken] = useState(null);
  return (
    <AuthContext.Provider value={{ token, setToken }}>
      <AppNavigator />
    </AuthContext.Provider>
  );
}
