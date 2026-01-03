import {createAsyncThunk, createSlice, ThunkDispatch} from "@reduxjs/toolkit";
import {CapturedImage} from "../../pages/RecordScreen";
import {RecordConfigProps} from "../../types";
import {updateImageTreatments} from "../../database/Queries";
import {loadOfflineAssets} from "../asyncThunks/AssetSaveOffline";

type RecordState = {
    images: CapturedImage[],
    config: RecordConfigProps,
    imageModifications: {
        isLoading: boolean,
    }
}

const initialState: RecordState = {
    images: [],
    config: {
        gps: {
            lat: 0,
            lon: 0,
        },
        frequency: '',
        isManual: false,
        gpsRadius: 0,
        selectedMode: 'gps',
    },
    imageModifications: {
        isLoading: false,
    },
}

const recordSlice = createSlice({
    name: 'record',
    initialState,
    reducers: {
        addImage(state, action) {
            state.images = [action.payload, ...state.images]
        },
        setConfig(state, action) {
            state.config = action.payload
        },
        clearImages(state) {
            state.images = [];
            state.config = {
                gpsRadius: 0,
                selectedMode: 'gps',
                gps: {
                    lat: 0,
                    lon: 0,
                },
                frequency: '',
                isManual: false,
            }
        },
        setGps(state, action) {
            state.config.gps = action.payload
        },
        removeImage(state, action) {
            state.images = state.images.filter((image) => image.uri !== action.payload)
        },
        setImageTreatments(state, action) {
            state.images = state.images.map((image) => {
                if (image.uri === action.payload.uri) {
                    return {
                        ...image,
                        treatments: action.payload.treatments,
                    }
                }
                return image;
            })
        },
    },
    extraReducers: (builder) => {
        builder.addCase(updateImageDataOnDb.pending, (state) => {
            state.imageModifications.isLoading = true;
        })
        builder.addCase(updateImageDataOnDb.fulfilled, (state) => {
            state.imageModifications.isLoading = false;
        })
        builder.addCase(updateImageDataOnDb.rejected, (state) => {
            state.imageModifications.isLoading = false;
        })
    }
})

export const updateImageDataOnDb = createAsyncThunk("record/updateImageDataOnDb", async (payload: { images: CapturedImage[], rowId: number, onSuccess: (dispatch: ThunkDispatch<any, any, any>) => void }, { dispatch }) => {
     await updateImageTreatments({
        images: payload.images,
        row_id: payload.rowId,
    });
     payload.onSuccess(dispatch)
     dispatch(loadOfflineAssets());
});

export default recordSlice.reducer;
export const {addImage, setConfig, clearImages, setGps, removeImage, setImageTreatments} = recordSlice.actions;
