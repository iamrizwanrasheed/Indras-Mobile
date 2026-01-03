import {createAsyncThunk, createSlice} from "@reduxjs/toolkit";
import AppStorage from "../../storage/AppStorage";


type User = {
    name: string,
    email: string,
    photo: string,
}

type AuthState = {
    isLoggedIn: boolean,
    user: User | null,
}


const initialState: AuthState = {
    isLoggedIn: false,
    user: null,
}
const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        login(state, action) {
            state.isLoggedIn = true;
            state.user = action.payload
        },
        logoutState(state) {
            state.isLoggedIn = false;
            state.user = null;
        },
    }
})

export const { login, logoutState } = authSlice.actions
export default authSlice.reducer;


export const logout = createAsyncThunk(
    'auth/logout',
    async (_, { dispatch }) => {
        try {
            await AppStorage.remove({
                key: 'auth-token'
            });
            dispatch(logoutState())
        } catch (e) {
            dispatch(logoutState())
        }
    })