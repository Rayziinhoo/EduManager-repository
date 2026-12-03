
import Link from "next/link";
import MatriculaForm from "../components/MatriculaForm";

export default function CadastroMatricula() {

    return (

        <div className="bg-cyan-50 p-8">

            <div className="max-w-2xl mx-auto">

                <div className="mb-6">

                    <Link
                        href="/matriculas"
                        className="text-sm font-medium text-purple-900 hover:underline"
                    >

                        Voltar para Listagem

                    </Link>

                    <div className="mt-4">

                        <h1 className="text-2xl font-bold text-purple-900">

                            Nova matrícula

                        </h1>

                        <p className="text-sm text-slate-900">

                            Selecione a turma e o aluno para realizar a matrícula

                        </p>

                    </div>

                </div>

                <div>

                    <MatriculaForm/>

                </div>

            </div>

        </div>

    );
}
