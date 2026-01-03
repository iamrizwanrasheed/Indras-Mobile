import { createSlice } from "@reduxjs/toolkit";

export type CameraSettingsState = {
  zoom: boolean;
  focusDepth: boolean;
};

const initialState: CameraSettingsState = {
  zoom: true,
  focusDepth: true,
};

const cameraSettingsSlice = createSlice({
  name: "cameraSettings",
  initialState,
  reducers: {
    toggleFocusDepth(state) {
      state.focusDepth = !state.focusDepth;
    },
    toggleZoom(state) {
      state.zoom = !state.zoom;
    },
    loadCameraSettings(state, action) {
      state.zoom = action.payload.zoom;
      state.focusDepth = action.payload.focusDepth;
    },
  },
});

export const { toggleFocusDepth, toggleZoom, loadCameraSettings } =
  cameraSettingsSlice.actions;

export default cameraSettingsSlice.reducer;
