import {createSlice} from "@reduxjs/toolkit";
import {CapturedImage} from "../../pages/RecordScreen";
import {CreateAssetResponse} from "../services/types";


type OfflineAsset = {
  id: string;
  title: string;
  categoryId: string;
  images: CapturedImage[];
  extraData: CreateAssetResponse | null;
  savedAt: string;
  is_synced: boolean;
  row_id: number;
  runname: string
};

type OfflineAssetState = {
  savingStatus: {
    isSaving: boolean;
    error: string | null;
  }
  savedAssets: OfflineAsset[] | [];
};

const intialState: OfflineAssetState = {
  savingStatus: {
    isSaving: false,
    error: null,
  },
  savedAssets: [],
};





const offlineAssetSlice = createSlice({
  name: "offlineAsset",
  initialState: intialState,
  reducers: {
    setSavingStatus: (state, action) => {
      state.savingStatus = action.payload;
    },
    clearSavingStatus: (state) => {
      state.savingStatus = {
        isSaving: false,
        error: null,
      };
    },
    setOfflineAssets: (state, action) => {
        state.savedAssets = action.payload;
    },
    updateRunImageTreatments: (state, action) => {
      const { row_id, updatedImages } = action.payload
      state.savedAssets = state.savedAssets.map((asset: OfflineAsset) => {
          if (asset.row_id === row_id) {
            asset.images = updatedImages
          }
          return asset
        })
    }
  },
});

export const {
  setOfflineAssets,
  updateRunImageTreatments,
  } = offlineAssetSlice.actions;

export default offlineAssetSlice.reducer;
