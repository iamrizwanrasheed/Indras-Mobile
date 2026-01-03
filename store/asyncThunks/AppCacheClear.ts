import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAsyncThunk } from "@reduxjs/toolkit";
import { deletePreviousRuns } from "../../database/Queries";
import { Toast } from "react-native-toast-message/lib/src/Toast";
import { clearDocumentDirectory } from "../../file-system/FileSystem";

import * as Updates from "expo-updates";
import * as SplashScreen from "expo-splash-screen";

export const clearAppCache = createAsyncThunk(
  "appCache/clearAppCache",
  async ({ onSuccess }: { onSuccess: () => void }, { dispatch }) => {
    try {
      await AsyncStorage.clear();
      await deletePreviousRuns();
      await clearDocumentDirectory();
      await Updates.reloadAsync();
      onSuccess();
    } catch (error) {
      console.log(error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Something went wrong",
      });
    }
  }
);
