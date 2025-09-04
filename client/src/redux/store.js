// src/redux/store.js - Fixed
import { configureStore } from "@reduxjs/toolkit";
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";
import storage from "redux-persist/lib/storage";
import orebiReducer from "./orebiSlice";
import authReducer from "./authSlice";

// Separate persist configs for each slice
const authPersistConfig = {
  key: "auth",
  storage,
};

const orebiPersistConfig = {
  key: "orebi",
  storage,
  blacklist: ['products'], // Don't persist cart products
};

export const store = configureStore({
  reducer: {
    orebi: persistReducer(orebiPersistConfig, orebiReducer),
    auth: persistReducer(authPersistConfig, authReducer),
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export let persistor = persistStore(store);