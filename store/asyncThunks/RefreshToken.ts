import {createAsyncThunk} from "@reduxjs/toolkit";
import axiosInstance from "./axios";
import AppStorage from "../../storage/AppStorage";
import {logout} from "../slices/authSlice";

const getRefreshToken = createAsyncThunk('auth/refreshToken', async (_, { dispatch }) => {
   try {
       const response = await axiosInstance.get('jwt/token');
       const tokens = await AppStorage.load({
           key: "auth-token",
       });
       if (tokens) {
           await AppStorage.save({
               key: "auth-token",
               data: {
                   ...tokens,
                   access_token: response.data.token,
               },
           });
       }
       return response.data
   }catch (err) {
       await AppStorage.remove({key: "auth-token"})
       dispatch(logout());
   }
});

export default getRefreshToken;