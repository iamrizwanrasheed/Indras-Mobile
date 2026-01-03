import { createSlice } from "@reduxjs/toolkit";
import { CreateAssetResponse } from "../services/types";


type AssetInitialState = {
    categoryId: number | null,
    assetId: number | null,
    isLoading: boolean,
    createdAsset: CreateAssetResponse | null,
    assetEntryStatus: {
        message: string,
        loading: boolean,
    },
    uploadingStatus: {
        message: string,
        loading: boolean,
    }
}


const initialState: AssetInitialState = {
    assetId: null,
    createdAsset: null,
    categoryId: null,
    isLoading: false,
    uploadingStatus: {
        message: '',
        loading: false,
    },
    assetEntryStatus: {
        message: '',
        loading: false,
    }
}


const createAssetSlice = createSlice({
    name: "createAsset",
    initialState,
    reducers: {
        setAssetId: (state, action) => {
            state.assetId = action.payload
                },
        setCategoryId: (state, action) => {
            state.categoryId = action.payload
        },
        setAssetEntryStatus: (state, action) => {
            state.assetEntryStatus = action.payload
        },
        setUploadingStatus: (state, action) => {
            state.uploadingStatus = action.payload
        },
        setCreatedAsset: (state, action) => {
            state.createdAsset = action.payload
        },
        setStatus: (state, action) => {
            state.isLoading = action.payload
        }
    }
});

export const { setAssetId, setCategoryId, setAssetEntryStatus, setUploadingStatus, setCreatedAsset, setStatus } = createAssetSlice.actions

export default createAssetSlice.reducer