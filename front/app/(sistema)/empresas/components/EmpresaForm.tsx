
"use client"

import {
    atualizarEmpresa,
    salvarEmpresa
} from "@/app/services/empresaService";

import ConsultaCep from "./ConsultaCep";

import {
    Empresa,
    EmpresaFormProps
} from "@/app/types/empresa";

import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, FormEvent } from "react";

export default function EmpresaForm(
    { empresaExistente }: EmpresaFormProps
) {

    const router = useRouter();

    const [empresa, setEmpresa] = useState<Empresa>(

        empresaExistente ||

        new Empresa(
            null,
            "",
            "",
            ""
        )
    );

    const [salvando, setSalvando] = useState(false);

    const handlerChange = (

        campo: "razaoSocial" | "nomeFantasia" | "cnpj",

        valor: string

    ) => {

        setEmpresa(

            valorAnterior =>

                new Empresa(

                    valorAnterior.id,

                    campo === "razaoSocial"
                        ? valor
                        : valorAnterior.razaoSocial,

                    campo === "nomeFantasia"
                        ? valor
                        : valorAnterior.nomeFantasia,

                    campo === "cnpj"
                        ? valor
                        : valorAnterior.cnpj
                )
        );
    }

    const handlerSalvar = async (
        event: FormEvent<HTMLFormElement>
    ) => {

        event.preventDefault();

        if (salvando) {

            return;
        }

        const cnpj = empresa.cnpj.replace(/[./\s-]/g, "");

        if (!/^[0-9]{14}$/.test(cnpj)) {

            alert("Informe um CNPJ com 14 números!");

            return;
        }

        if (
            !empresa.razaoSocial.trim() ||
            !empresa.nomeFantasia.trim()
        ) {

            alert("Preencha todos os campos!");

            return;
        }

        const empresaSalvar = new Empresa(

            empresa.id,

            empresa.razaoSocial.trim(),

            empresa.nomeFantasia.trim(),

            cnpj
        );

        try {

            setSalvando(true);

            if (empresaExistente) {

                await atualizarEmpresa(empresaSalvar);

                alert("Empresa foi atualizada com sucesso!");

            } else {

                await salvarEmpresa(empresaSalvar);

                alert("Empresa foi salva com sucesso!");
            }

            router.push("/empresas");

        } catch (error) {

            if (axios.isAxiosError(error)) {

                if (error.response?.status === 409) {

                    alert("Já existe uma empresa com este CNPJ!");

                } else if (error.response?.status === 403) {

                    alert("Usuário sem permissão para esta operação!");

                } else if (error.response?.status === 400) {

                    alert("Verifique os dados informados!");

                } else if (error.response?.status === 404) {

                    alert("Empresa não encontrada!");

                } else {

                    alert("Erro ao salvar a empresa!");
                }

            } else {

                alert("Erro ao salvar a empresa!");
            }

        } finally {

            setSalvando(false);
        }
    }

    return (

        <form
            onSubmit={handlerSalvar}
            className="flex flex-col gap-4 bg-white p-8 rounded-2xl shadow-lg border border-blue-900/20 max-w-md"
        >

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    Razão social:

                </label>

                <input
                    name="razaoSocial"
                    value={empresa.razaoSocial}
                    onChange={(e) =>
                        handlerChange("razaoSocial", e.target.value)
                    }
                    required
                    placeholder="Ex: Escola EduManager LTDA"
                    className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                />

            </div>

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    Nome fantasia:

                </label>

                <input
                    name="nomeFantasia"
                    value={empresa.nomeFantasia}
                    onChange={(e) =>
                        handlerChange("nomeFantasia", e.target.value)
                    }
                    required
                    placeholder="Ex: Escola EduManager"
                    className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                />

            </div>

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    CNPJ:

                </label>

                <input
                    name="cnpj"
                    value={empresa.cnpj}
                    onChange={(e) =>
                        handlerChange("cnpj", e.target.value)
                    }
                    required
                    inputMode="numeric"
                    maxLength={18}
                    placeholder="00.000.000/0000-00"
                    className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                />

            </div>

            <ConsultaCep/>

            <div className="flex items-center justify-end gap-4 mt-2">

                <Link
                    href="/empresas"
                    className="px-4 py-2 border-2 border-purple-900 text-purple-900 font-semibold rounded-lg hover:bg-purple-900 hover:text-white transition-colors"
                >

                    Cancelar

                </Link>

                <button
                    type="submit"
                    disabled={salvando}
                    className="px-4 py-2 bg-purple-900 hover:bg-purple-800 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >

                    {salvando ? "Salvando..." : "Salvar"}

                </button>

            </div>

        </form>

    );
}
