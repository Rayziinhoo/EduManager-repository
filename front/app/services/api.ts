
"use client"

import axios from "axios";

import { store } from "../redux/store";
import { logout } from "../redux/slices/authSlice";

const api = axios.create({

    baseURL: "http://localhost:8080"

});

api.interceptors.request.use(

    (config) => {

        const token = store.getState().auth.token;

        if (
            token &&
            config.url !== "/auth/login"
        ) {

            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },

    (error) => {

        return Promise.reject(error);
    }
);

api.interceptors.response.use(

    (response) => {

        return response;
    },

    (error) => {

        if (
            error.response?.status === 401 &&
            error.config?.url !== "/auth/login"
        ) {

            const tokenAtual =
                store.getState().auth.token;

            const tokenRequisicao =
                error.config?.headers?.Authorization;

            if (
                !tokenAtual ||
                tokenRequisicao === `Bearer ${tokenAtual}`
            ) {

                store.dispatch(logout());
            }
        }

        return Promise.reject(error);
    }
);

export default api;
