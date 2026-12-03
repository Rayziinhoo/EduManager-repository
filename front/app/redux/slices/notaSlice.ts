
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import { NotaState } from "@/app/types/nota";

import { logout } from "./authSlice";

const initialState: NotaState = {

    filtroTurma: "",

    filtroAluno: "",

    filtroAvaliacao: ""

};

const notaSlice = createSlice({

    name: "nota",

    initialState,

    reducers: {

        alterarFiltroTurma: (
            state,
            action: PayloadAction<string>
        ) => {

            state.filtroTurma = action.payload;
        },

        alterarFiltroAluno: (
            state,
            action: PayloadAction<string>
        ) => {

            state.filtroAluno = action.payload;
        },

        alterarFiltroAvaliacao: (
            state,
            action: PayloadAction<string>
        ) => {

            state.filtroAvaliacao = action.payload;
        },

        limparFiltros: () => {

            return { ...initialState };
        }

    },

    extraReducers: (builder) => {

        builder.addCase(logout, () => {

            return { ...initialState };

        });

    }

});

export const {

    alterarFiltroTurma,

    alterarFiltroAluno,

    alterarFiltroAvaliacao,

    limparFiltros

} = notaSlice.actions;

export default notaSlice.reducer;
