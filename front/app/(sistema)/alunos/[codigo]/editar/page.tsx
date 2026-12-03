
"use client"

import { Aluno } from "@/app/types/aluno";
import { consultaAlunoPorId } from "@/app/services/alunoService";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import AlunoForm from "../../components/AlunoForm";

export default function EditarAluno() {

    const parametros = useParams();

    const router = useRouter();

    const codigo = Number(parametros.codigo);

    const [aluno, setAluno] =
        useState<Aluno | null>(null);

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

                const valorAlunoBack =
                    await consultaAlunoPorId(codigo);

                if (!valorAlunoBack) {

                    throw new Error("Aluno não encontrado!");
                }

                if (ativo) {

                    setAluno(valorAlunoBack);
                }

            } catch {

                if (ativo) {

                    alert("Erro ao consultar o aluno!");

                    router.replace("/alunos");
                }
            }
        }

        buscarDados();

        return () => {

            ativo = false;
        };

    }, [codigo, router]);

    if (!aluno) {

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
                        href="/alunos"
                        className="text-sm font-medium text-purple-900 hover:underline"
                    >

                        Voltar para Listagem

                    </Link>

                    <div className="mt-4">

                        <h1 className="text-2xl font-bold text-purple-900">

                            Editar aluno {codigo}

                        </h1>

                        <p className="text-sm text-slate-900">

                            Preencha os dados para editar o aluno

                        </p>

                    </div>

                </div>

                <div>

                    <AlunoForm
                        key={aluno.id}
                        alunoExistente={aluno}
                    />

                </div>

            </div>

        </div>

    );
}
