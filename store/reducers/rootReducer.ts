import { combineReducers } from "@reduxjs/toolkit";

import authSlice from "../slices/authSlice";
import { photoProjectApi } from "../services/PhotoProjectApi";
import recordSlice from "../slices/recordSlice";
import createAssetSlice from "../slices/createAssetSlice";
import saveAssetSlice from "../slices/offlineAssetSlice";
import uploadSlice from "../slices/uploadSlice";
import runConfigSlice from "../slices/runConfigSlice";
import gpsSlice from "../slices/gpsSlice";
import cameraSettingsSlice from "../slices/cameraSettingsSlice";

const rootReducer = combineReducers({
  auth: authSlice,
  record: recordSlice,
  createAsset: createAssetSlice,
  saveAsset: saveAssetSlice,
  uploadAsset: uploadSlice,
  runConfig: runConfigSlice,
  gps: gpsSlice,
  cameraSettings: cameraSettingsSlice,
  [photoProjectApi.reducerPath]: photoProjectApi.reducer,
});

export default rootReducer;

export type RootState = ReturnType<typeof rootReducer>;
