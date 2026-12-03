
"use client"

import { Nota } from "@/app/types/nota";
import { consultaNotaPorId } from "@/app/services/notaService";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import NotaForm from "../../components/NotaForm";

export default function EditarNota() {

    const parametros = useParams();

    const router = useRouter();

    const codigo = Number(parametros.codigo);

    const [nota, setNota] =
        useState<Nota | null>(null);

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

                const valorNotaBack =
                    await consultaNotaPorId(codigo);

                if (
                    !valorNotaBack ||
                    valorNotaBack.tipoAvaliacao === "INVALIDA"
                ) {

                    throw new Error("Avaliação indisponível!");
                }

                if (ativo) {

                    setNota(valorNotaBack);
                }

            } catch {

                if (ativo) {

                    alert("Nota não encontrada ou indisponível para edição!");

                    router.replace("/notas");
                }
            }
        }

        buscarDados();

        return () => {

            ativo = false;
        };

    }, [codigo, router]);

    if (!nota) {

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
                        href="/notas"
                        className="text-sm font-medium text-purple-900 hover:underline"
                    >

                        Voltar para Listagem

                    </Link>

                    <div className="mt-4">

                        <h1 className="text-2xl font-bold text-purple-900">

                            Editar nota {codigo}

                        </h1>

                        <p className="text-sm text-slate-900">

                            Preencha os dados para editar a avaliação

                        </p>

                    </div>

                </div>

                <div>

                    <NotaForm
                        key={nota.id}
                        notaExistente={nota}
                    />

                </div>

            </div>

        </div>

    );
}
