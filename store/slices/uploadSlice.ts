import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { CapturedImage } from "../../pages/RecordScreen";
import axiosInstance from "../asyncThunks/axios";
import { db } from "../../database/Database";
import { loadOfflineAssets } from "../asyncThunks/AssetSaveOffline";
import { Toast } from "react-native-toast-message/lib/src/Toast";

type UploadState = {
  isUploading: boolean;
  error: string | null;
  runId: string | null;
  assetId: string | null;
  entityId: string | null;
  imageUpload: {
    error: string | null;
    imageUri: string | null;
    totalImages: number;
    currentImage: number;
  };
};

const initialState: UploadState = {
  isUploading: false,
  error: null,
  runId: null,
  assetId: null,
  entityId: null,
  imageUpload: {
    error: null,
    imageUri: null,
    totalImages: 0,
    currentImage: 0,
  },
};

const uploadSlice = createSlice({
  name: "upload",
  initialState,
  reducers: {
    setRunId: (state, action) => {
      state.runId = action.payload.runId;
    },
    setAssetId: (state, action) => {
      state.assetId = action.payload.assetId;
    },
    startUploading: (state) => {
      state.isUploading = true;
    },
    stopUploading: (state) => {
      state.isUploading = false;
    },
    setEntityId: (state, action) => {
      state.entityId = action.payload;
    },
    setTotalImages: (state, action) => {
      state.imageUpload.totalImages = action.payload;
    },
    setCurrentImage: (state, action) => {
      state.imageUpload.currentImage = action.payload;
    },
  },
});

export const {
  setRunId,
  setAssetId,
  startUploading,
  stopUploading,
  setEntityId,
  setTotalImages,
  setCurrentImage,
} = uploadSlice.actions;

export default uploadSlice.reducer;

export type ImageUploadRequest = {
  images: CapturedImage[];
  assetId: string;
  runId: string;
  category: string;
  row_id: number;
};

type mediaid = string;

export type ImageUploadResponse = {
  mediaIds: mediaid[];
};

export const uploadImages = createAsyncThunk<
  ImageUploadResponse,
  ImageUploadRequest
>("upload/uploadImages", async (data, { dispatch }) => {
  try {
    dispatch(setEntityId(data.row_id));
    dispatch(startUploading());
    dispatch(setTotalImages(data.images.length));
    dispatch(setCurrentImage(0));

    const mediaIds: mediaid[] = [];
    for (let i = 0; i < data.images.length; i++) {
      dispatch(setCurrentImage(i + 1));
      let image = data.images[i];
      const payload = new FormData();
      payload.append("assetid", data.assetId);
      payload.append("runid", data.runId);
      payload.append("category", data.category);
      if (image.treatments) {
        const treatments = image.treatments
          .map((treatment) => treatment.id)
          .join(",");
        payload.append("treatment", treatments);
      }
      payload.append("image", {
        uri: image.uri,
        name: image.uri.split("/").pop() as string,
        type: "image/jpg",
      } as any);

      payload.append("date", image.capturedTimeStamp);
      payload.append("longitude", `${image.longitude}`);
      payload.append("latitude", `${image.latitude}`);

      const response = await axiosInstance.post(
        "rest/groupassets/media/fileupload",
        payload,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      const json = await response.data;
      //console.log("json", json);
      mediaIds.push(json.mediaid);
    }

    db.transaction((tx) => {
      tx.executeSql(
        "UPDATE previous_runs SET is_synced = ? WHERE id = ?",
        [1, data.row_id],
        (_, { insertId }) => {
          dispatch(stopUploading());
          dispatch(loadOfflineAssets());
        }
      );
    });

    return { mediaIds: mediaIds };
  } catch (error) {
    console.log(error);
    dispatch(stopUploading());
    Toast.show({
      type: "error",
      text1: "Error",
      text2: "Error uploading images",
      visibilityTime: 3000,
      autoHide: true,
    });
    throw error;
  }
});
