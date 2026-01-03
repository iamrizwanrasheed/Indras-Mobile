import React, { useEffect } from "react";
import { createStackNavigator } from "@react-navigation/stack";

import LoginScreen from "../pages/LoginScreen";
import HomeScreen from "../pages/HomeScreen";
import ManageAssetsScreen from "../pages/ManageAssetsScreen";
import PreviousRunsScreen from "../pages/PreviousRunsScreen";
import RecordAssetScreen from "../pages/RecordAssetScreen";

import type { RootStackParamList } from "../types";
import RecordScreen from "../pages/RecordScreen";
import { Toast } from "react-native-toast-message/lib/src/Toast";

import CreateEntryScreen from "../pages/CreateEntryScreen";

import ImageDetails from "../pages/ImageDetails";
import AssetViewScreen from "../pages/AssetViewScreen";

import PreviousRunDetails from "../pages/PreviousRunDetails";
import { useSelector } from "react-redux";
import ResetPassword from "../pages/ResetPassword";
import SettingsScreen from "../pages/SettingsScreen";
import { AppDispatch, RootState } from "../store/store";
import AppStorage from "../storage/AppStorage";
import { CAMERA_SETTINGS_KEY } from "../store/asyncThunks/AppSettings";
import { useDispatch } from "react-redux";
import { loadCameraSettings } from "../store/slices/cameraSettingsSlice";
import RecordModeScreen from "../pages/RecordModeScreen";
import HelpScreen from "../pages/HelpScreen";

const Stack = createStackNavigator<RootStackParamList>();

const AppNavigation = () => {
  const isLoggedIn = useSelector((state: RootState) => state.auth.isLoggedIn);

  const dispatch = useDispatch<AppDispatch>();

  async function loadInitialCameraSettings() {
    try {
      const cameraSettings = await AppStorage.load({
        key: CAMERA_SETTINGS_KEY,
      });
      if (cameraSettings) {
        dispatch(loadCameraSettings(cameraSettings));
      }
    } catch (error) {
      //do nothing use defaults
    }
  }

  useEffect(() => {
    loadInitialCameraSettings();
  }, []);

  return (
    <>
      <Stack.Navigator detachInactiveScreens={true} initialRouteName="Login">
        <>
          {isLoggedIn ? (
            <>
              <Stack.Screen
                name="Home"
                component={HomeScreen}
                options={{ title: "Home", headerShown: false }}
              />
              <Stack.Screen
                name="ManageAssets"
                component={ManageAssetsScreen}
                options={() => ({
                  title: "Manage Assets",
                })}
              />
              <Stack.Screen
                name="PreviousRuns"
                component={PreviousRunsScreen}
                options={{ title: "Previous Runs" }}
              />
              <Stack.Screen
                name="RecordAsset"
                component={RecordAssetScreen}
                options={{ title: "Record Asset" }}
              />
              <Stack.Screen
                name={"AssetView"}
                component={AssetViewScreen}
                options={{ title: "Asset Details" }}
              />

              <Stack.Screen
                name="Record"
                component={RecordScreen}
                options={{ title: "Record" }}
              />
              <Stack.Screen
                name={"PreviousRunDetails"}
                component={PreviousRunDetails}
                options={{ title: "Run Details" }}
              />
              <Stack.Screen
                name="CreateEntry"
                component={CreateEntryScreen}
                options={{ title: "Save Run" }}
              />
              <Stack.Screen
                name={"ImageDetails"}
                component={ImageDetails}
                options={{ title: "Image Details" }}
              />
              <Stack.Screen
                name="Settings"
                component={SettingsScreen}
                options={{ title: "Settings", headerShown: false }}
              />
              <Stack.Screen
                name="RecordMode"
                component={RecordModeScreen}
                options={{ title: "Record Mode" }}
              />
              <Stack.Screen
                name="Help"
                component={HelpScreen}
                options={{ title: "Help", headerShown: false }}
              />
            </>
          ) : (
            <>
              <Stack.Screen
                name="Login"
                component={LoginScreen}
                options={{ title: "Login", headerShown: false }}
              />
              <Stack.Screen
                name="forgotPassword"
                component={ResetPassword}
                options={{ title: "forgotPassword", headerShown: false }}
              />
            </>
          )}
        </>
      </Stack.Navigator>

      <Toast topOffset={60} />
    </>
  );
};

export default AppNavigation;
