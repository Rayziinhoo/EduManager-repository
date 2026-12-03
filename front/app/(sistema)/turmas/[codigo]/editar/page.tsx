
"use client"

import { Turma } from "@/app/types/turma";
import { consultaTurmaPorId } from "@/app/services/turmaService";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import TurmaForm from "../../components/TurmaForm";

export default function EditarTurma() {

    const parametros = useParams();

    const router = useRouter();

    const codigo = Number(parametros.codigo);

    const [turma, setTurma] =
        useState<Turma | null>(null);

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

                const valorTurmaBack =
                    await consultaTurmaPorId(codigo);

                if (!valorTurmaBack) {

                    throw new Error("Turma não encontrada!");
                }

                if (ativo) {

                    setTurma(valorTurmaBack);
                }

            } catch {

                if (ativo) {

                    alert("Erro ao consultar a turma!");

                    router.replace("/turmas");
                }
            }
        }

        buscarDados();

        return () => {

            ativo = false;
        };

    }, [codigo, router]);

    if (!turma) {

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
                        href="/turmas"
                        className="text-sm font-medium text-purple-900 hover:underline"
                    >

                        Voltar para Listagem

                    </Link>

                    <div className="mt-4">

                        <h1 className="text-2xl font-bold text-purple-900">

                            Editar turma {codigo}

                        </h1>

                        <p className="text-sm text-slate-900">

                            Preencha os dados para editar a turma

                        </p>

                    </div>

                </div>

                <div>

                    <TurmaForm
                        key={turma.id}
                        turmaExistente={turma}
                    />

                </div>

            </div>

        </div>

    );
}
