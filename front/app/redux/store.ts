
import { configureStore } from "@reduxjs/toolkit";

import authReducer from "../redux/slices/authSlice";

import notaReducer from "../redux/slices/notaSlice";

export const store = configureStore({

    reducer: {

        auth: authReducer,

        nota: notaReducer

    }

});

export type RootState =
    ReturnType<typeof store.getState>;

export type AppDispath =
    typeof store.dispatch;
