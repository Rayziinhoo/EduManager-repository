
"use client"

import Link from "next/link";
import EmpresaForm from "../../components/EmpresaForm";

import {
    useParams,
    useRouter
} from "next/navigation";

import { useEffect, useState } from "react";
import { Empresa } from "@/app/types/empresa";
import { consultaEmpresaPorId } from "@/app/services/empresaService";

export default function EditarEmpresa() {

    const parametro = useParams();

    const router = useRouter();

    const codigo = Number(parametro.codigo);

    const [empresa, setEmpresa] =
        useState<Empresa | null>(null);

    useEffect(() => {

        let ativo = true;

        const buscarDados = async () => {

            try {

                if (
                    !Number.isInteger(codigo) ||
                    codigo <= 0
                ) {

                    throw new Error("Código inválido!");
                }

                const valorEmpresaBack =
                    await consultaEmpresaPorId(codigo);

                if (ativo) {

                    setEmpresa(valorEmpresaBack);
                }

            } catch {

                if (ativo) {

                    alert("Erro ao consultar a empresa!");

                    router.replace("/empresas");
                }
            }
        }

        buscarDados();

        return () => {

            ativo = false;
        };

    }, [codigo, router]);

    if (!empresa) {

        return (

            <div className="p-8">

                Carregando Dados...

            </div>
        );
    }

    return (

        <div className="bg-cyan-50 p-8">

            <div className="max-w-2xl mx-auto">

                <div className="mb-6">

                    <Link
                        href="/empresas"
                        className="text-sm font-medium text-purple-900 hover:underline"
                    >

                        Voltar para Listagem

                    </Link>

                    <div className="mt-4">

                        <h1 className="text-2xl font-bold text-purple-900">

                            Editar empresa {codigo}

                        </h1>

                        <p className="text-sm text-slate-900">

                            Preencha os dados para editar a empresa

                        </p>

                    </div>

                </div>

                <div>

                    <EmpresaForm
                        key={empresa.id}
                        empresaExistente={empresa}
                    />

                </div>

            </div>

        </div>

    );
}
