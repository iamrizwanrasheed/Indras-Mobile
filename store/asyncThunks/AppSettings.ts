import { createAsyncThunk } from "@reduxjs/toolkit";
import AppStorage from "../../storage/AppStorage";
import { CameraSettingsState } from "../slices/cameraSettingsSlice";

export const CAMERA_SETTINGS_KEY = "cameraSettings";

export const changeAndSaveCameraSettings = createAsyncThunk(
  "appSettings/saveCameraSettings",
  async (
    { settings, action }: { settings: CameraSettingsState; action: any },
    { dispatch }
  ) => {
    try {
      await AppStorage.save({
        key: CAMERA_SETTINGS_KEY,
        data: settings,
      });
      dispatch(action());
    } catch (error) {
      console.log(error);
    }
  }
);
