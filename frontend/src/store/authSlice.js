import {
  createAsyncThunk,
  createSlice,
} from "@reduxjs/toolkit";

import axios from "axios";

const API_BASE =
  "http://localhost:8080";

// ==========================================
// LOAD USER FROM LOCAL STORAGE
// ==========================================

let storedUser = null;

try {
  const savedUser =
    localStorage.getItem("user");

  if (savedUser) {
    storedUser =
      JSON.parse(savedUser);
  }
} catch (error) {
  console.error(
    "Failed to parse stored user:",
    error
  );

  localStorage.removeItem("user");
}

// ==========================================
// INITIAL STATE
// ==========================================

const initialState = {
  user: storedUser || null,

  isLoggedIn:
    storedUser ? true : false,

  loading: false,

  error: null,
};

// ==========================================
// LOGIN
// ==========================================

export const login =
  createAsyncThunk(
    "auth/login",

    async (
      userData,
      thunkAPI
    ) => {
      try {
        const response =
          await axios.post(
            `${API_BASE}/api/auth/login`,
            userData,
            {
              headers: {
                "Content-Type":
                  "application/json",
              },
            }
          );

        localStorage.setItem(
          "user",
          JSON.stringify(
            response.data
          )
        );

        return response.data;
      } catch (error) {
        console.error(
          "Login API error:",
          error.response?.status,
          error.response?.data
        );

        return thunkAPI.rejectWithValue(
          error.response?.data || {
            message:
              "Login failed",
          }
        );
      }
    }
  );

// ==========================================
// REGISTER
// ==========================================

export const register =
  createAsyncThunk(
    "auth/register",

    async (
      userData,
      thunkAPI
    ) => {
      try {
        const response =
          await axios.post(
            `${API_BASE}/api/auth/register`,
            userData,
            {
              headers: {
                "Content-Type":
                  "application/json",
              },
            }
          );

        return response.data;
      } catch (error) {
        console.error(
          "Registration API error:",
          error.response?.status,
          error.response?.data
        );

        return thunkAPI.rejectWithValue(
          error.response?.data || {
            message:
              "Registration failed",
          }
        );
      }
    }
  );

// ==========================================
// AUTH SLICE
// ==========================================

const authSlice =
  createSlice({
    name: "auth",

    initialState,

    reducers: {
      logout: (state) => {
        localStorage.removeItem(
          "user"
        );

        state.user = null;

        state.isLoggedIn =
          false;

        state.loading =
          false;

        state.error = null;
      },
    },

    extraReducers: (
      builder
    ) => {
      builder

        // ==============================
        // LOGIN
        // ==============================

        .addCase(
          login.pending,
          (state) => {
            state.loading =
              true;

            state.error =
              null;
          }
        )

        .addCase(
          login.fulfilled,
          (
            state,
            action
          ) => {
            state.loading =
              false;

            state.isLoggedIn =
              true;

            state.user =
              action.payload;

            state.error =
              null;
          }
        )

        .addCase(
          login.rejected,
          (
            state,
            action
          ) => {
            state.loading =
              false;

            state.isLoggedIn =
              false;

            state.error =
              action.payload;
          }
        )

        // ==============================
        // REGISTER
        // ==============================

        .addCase(
          register.pending,
          (state) => {
            state.loading =
              true;

            state.error =
              null;
          }
        )

        .addCase(
          register.fulfilled,
          (state) => {
            state.loading =
              false;

            state.error =
              null;
          }
        )

        .addCase(
          register.rejected,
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

// ==========================================
// EXPORTS
// ==========================================

export const {
  logout,
} = authSlice.actions;

export default authSlice.reducer;