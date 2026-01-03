import { createSlice } from "@reduxjs/toolkit";

const gpsSlice = createSlice({
  name: "gps",
  initialState: {
    lat: 0,
    lon: 0,
    heading: 0,
  },
  reducers: {
    setGps(state, action) {
      state.lat = action.payload.lat;
      state.lon = action.payload.lon;
      heading: action.payload.heading;
    },
  },
});

export const { setGps } = gpsSlice.actions;

export default gpsSlice.reducer;
