
'use client'

import axios from "axios";
import { obterToken, limparSessao } from "./sessaoService";
import { store } from "../redux/store";
import { logout } from "../redux/slices/authSlice";

const api = axios.create({

    baseURL: "http://localhost:8080"
});

api.interceptors.request.use(

    (config) => {

        const token = obterToken();

        if (token && config.url !== "/auth/login") {

            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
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

            limparSessao();

            store.dispatch(logout());
        }

        return Promise.reject(error);
    }
);

export default api;
