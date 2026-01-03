import {createAsyncThunk} from "@reduxjs/toolkit";
import axiosInstance from "./axios";
import {updateRunId} from "../../database/Queries";
import {Toast} from "react-native-toast-message/lib/src/Toast";

type CreateRunProps = {
    row_id: number;
    runName: string;
    category: string;
    assetId: string;
    onSuccess: (runId: string, dispatcher: any) => void;
}


const createRun = createAsyncThunk(
    'createRun',
    async (data: CreateRunProps, {dispatch}) => {
        try {
            const {runName, category, assetId, onSuccess, row_id} = data;
            const payload = new FormData();
            payload.append("assetid", assetId);
            payload.append("category", category);
            payload.append("runname", runName);
            const response = await axiosInstance.post('rest/groupassets/createasset', payload, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            if (response.data["runid:"]) {
                await updateRunId(String(row_id), response.data["runid:"]);
                onSuccess(response.data['runid:'], dispatch);
            }
        } catch (e: any) {
            Toast.show({
                type: "error",
                text1: "Error",
                text2: e?.data?.message || "Something went wrong",
            })
        }
    })

export default createRun;