
"use client"

import { useState } from "react";

import axios from "axios";

import { Endereco } from "@/app/types/endereco";

import { consultarCep } from "@/app/services/enderecoService";

export default function ConsultaCep() {

    const [cep, setCep] =
        useState("");

    const [endereco, setEndereco] =
        useState<Endereco | null>(null);

    const [consultando, setConsultando] =
        useState(false);

    const [erro, setErro] =
        useState("");

    const classeInput =
        "border border-cyan-200 rounded-lg px-3 py-2 " +
        "focus:outline-none focus:ring-2 focus:ring-cyan-400 " +
        "focus:border-cyan-400";

    const handlerBuscarCep = async () => {

        if (consultando) {

            return;
        }

        setErro("");

        setEndereco(null);

        if (!/^[0-9]{5}-?[0-9]{3}$/.test(cep.trim())) {

            setErro("Informe um CEP com 8 números!");

            return;
        }

        try {

            setConsultando(true);

            const dados = await consultarCep(

                cep.trim().replace("-", "")

            );

            setEndereco(dados);

            setCep(dados.cep);

        } catch (error) {

            if (axios.isAxiosError(error)) {

                switch (error.response?.status) {

                    case 400:

                        setErro("CEP inválido!");

                        break;

                    case 404:

                        setErro("CEP não encontrado!");

                        break;

                    case 403:

                        setErro("Usuário sem permissão!");

                        break;

                    case 503:

                        setErro(
                            "ViaCEP temporariamente indisponível!"
                        );

                        break;

                    default:

                        setErro(
                            "Não foi possível consultar o CEP!"
                        );
                }

            } else {

                setErro("Erro ao consultar o endereço!");
            }

        } finally {

            setConsultando(false);
        }
    }

    const camposEndereco = [

        {

            nome: "logradouro",

            label: "Logradouro:",

            valor: endereco?.logradouro ?? ""
        },

        {

            nome: "bairro",

            label: "Bairro:",

            valor: endereco?.bairro ?? ""
        },

        {

            nome: "cidade",

            label: "Cidade:",

            valor: endereco?.cidade ?? ""
        },

        {

            nome: "uf",

            label: "UF:",

            valor: endereco?.uf ?? ""
        }
    ];

    return (

        <div className="flex flex-col gap-4 border-t border-cyan-200 pt-4 mt-2">

            <div>

                <h2 className="text-lg font-bold text-purple-900">

                    Consulta de endereço

                </h2>

                <p className="text-xs text-slate-500 mt-1">

                    Consulte o endereço da instituição pelo CEP.

                </p>

            </div>

            <div className="flex flex-col gap-1">

                <label
                    htmlFor="consulta-cep"
                    className="text-sm font-medium text-purple-900"
                >

                    CEP:

                </label>

                <div className="flex gap-2">

                    <input
                        id="consulta-cep"
                        value={cep}
                        onChange={(e) => {

                            setCep(e.target.value);

                            setEndereco(null);

                            setErro("");
                        }}
                        inputMode="numeric"
                        maxLength={9}
                        disabled={consultando}
                        placeholder="00000-000"
                        className={
                            classeInput + " min-w-0 flex-1"
                        }
                    />

                    <button
                        type="button"
                        onClick={handlerBuscarCep}
                        disabled={consultando}
                        className="px-3 py-2 bg-purple-900 hover:bg-purple-800 text-white text-sm font-semibold rounded-lg disabled:opacity-50"
                    >

                        {consultando

                            ? "Buscando..."

                            : "Buscar CEP"}

                    </button>

                </div>

            </div>

            {erro && (

                <p
                    role="alert"
                    className="text-xs text-red-600"
                >

                    {erro}

                </p>

            )}

            {endereco && (

                <p
                    role="status"
                    className="text-xs text-green-700"
                >

                    Endereço localizado com sucesso!

                </p>

            )}

            {camposEndereco.map((campo) => (

                <div
                    key={campo.nome}
                    className="flex flex-col gap-1"
                >

                    <label
                        htmlFor={"consulta-" + campo.nome}
                        className="text-sm font-medium text-purple-900"
                    >

                        {campo.label}

                    </label>

                    <input
                        id={"consulta-" + campo.nome}
                        value={campo.valor}
                        readOnly
                        className={
                            classeInput +
                            " bg-slate-100 text-slate-700"
                        }
                    />

                </div>

            ))}

            <p className="text-xs text-slate-500">

                Os dados são apresentados para consulta
                e não serão armazenados no cadastro.

            </p>

        </div>

    );
}
