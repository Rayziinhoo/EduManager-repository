
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import { AuthState } from "@/app/types/auth";
import { Usuario } from "@/app/types/usuario";

const initialState: AuthState = {

    usuario: null,

    token: ""

};

const authSlice = createSlice({

    name: "auth",

    initialState,

    reducers: {

        armazenarToken: (
            state,
            action: PayloadAction<string>
        ) => {

            state.token = action.payload;

            state.usuario = null;
        },

        login: (
            state,
            action: PayloadAction<{

                token: string;

                usuario: Usuario;

            }>
        ) => {

            state.token = action.payload.token;

            state.usuario = action.payload.usuario;
        },

        logout: (state) => {

            state.usuario = null;

            state.token = "";
        }

    }

});

export const {

    armazenarToken,

    login,

    logout

} = authSlice.actions;

export default authSlice.reducer;
