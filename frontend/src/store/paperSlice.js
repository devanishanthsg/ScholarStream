import {
  createAsyncThunk,
  createSlice,
} from "@reduxjs/toolkit";

import axios from "axios";

const API_BASE =
  "http://localhost:8080";

// ==========================================
// INITIAL STATE
// ==========================================

const initialState = {
  items: [],
  loading: false,
  error: null,
};

// ==========================================
// FETCH PAPERS
// ==========================================

export const fetchPapers =
  createAsyncThunk(
    "papers/fetchAll",
    async (_, thunkAPI) => {
      try {
        const response =
          await axios.get(
            `${API_BASE}/api/papers`
          );

        return response.data;
      } catch (error) {
        return thunkAPI.rejectWithValue(
          error.response?.data || {
            message:
              "Failed to fetch papers",
          }
        );
      }
    }
  );

// ==========================================
// SEARCH PAPERS
// ==========================================

export const searchPapers =
  createAsyncThunk(
    "papers/search",
    async (
      keyword,
      thunkAPI
    ) => {
      try {
        const response =
          await axios.get(
            `${API_BASE}/api/papers/search/app?q=${encodeURIComponent(
              keyword
            )}`
          );

        return response.data;
      } catch (error) {
        return thunkAPI.rejectWithValue(
          error.response?.data || {
            message:
              "Failed to search papers",
          }
        );
      }
    }
  );

// ==========================================
// SLICE
// ==========================================

const paperSlice =
  createSlice({
    name: "papers",

    initialState,

    reducers: {},

    extraReducers: (
      builder
    ) => {
      builder

        // FETCH ALL

        .addCase(
          fetchPapers.pending,
          (state) => {
            state.loading =
              true;

            state.error =
              null;
          }
        )

        .addCase(
          fetchPapers.fulfilled,
          (
            state,
            action
          ) => {
            state.loading =
              false;

            state.items =
              action.payload;

            state.error =
              null;
          }
        )

        .addCase(
          fetchPapers.rejected,
          (
            state,
            action
          ) => {
            state.loading =
              false;

            state.error =
              action.payload;
          }
        )

        // SEARCH

        .addCase(
          searchPapers.pending,
          (state) => {
            state.loading =
              true;

            state.error =
              null;
          }
        )

        .addCase(
          searchPapers.fulfilled,
          (
            state,
            action
          ) => {
            state.loading =
              false;

            state.items =
              action.payload;

            state.error =
              null;
          }
        )

        .addCase(
          searchPapers.rejected,
          (
            state,
            action
          ) => {
            state.loading =
              false;

            state.error =
              action.payload;
          }
        );
    },
  });

export default paperSlice.reducer;