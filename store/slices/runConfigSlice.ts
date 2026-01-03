import { createSlice } from "@reduxjs/toolkit";

const runConfigSlice = createSlice({
  name: "runConfig",
  initialState: {
    run: {
      selectedRun: undefined,
    },
    category: {
      selectedCategory: undefined,
    },
  },
  reducers: {
    setSelectedRun: (state, action) => {
      state.run.selectedRun = action.payload;
    },
    setSelectedCategory: (state, action) => {
      state.category.selectedCategory = action.payload;
    },
  },
});

export const { setSelectedRun, setSelectedCategory } = runConfigSlice.actions;

export default runConfigSlice.reducer;
