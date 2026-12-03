
import Link from "next/link";
import EmpresaForm from "../components/EmpresaForm";

export default function CadastroEmpresa() {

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

                            Nova empresa

                        </h1>

                        <p className="text-sm text-slate-900">

                            Preencha os dados para registrar uma nova empresa

                        </p>

                    </div>

                </div>

                <div>

                    <EmpresaForm/>

                </div>

            </div>

        </div>

    );
}
