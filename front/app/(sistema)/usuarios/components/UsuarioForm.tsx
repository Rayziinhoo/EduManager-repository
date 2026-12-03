
"use client"

import {
    atualizarUsuario,
    salvarUsuario
} from "@/app/services/usuarioService";

import { buscarListaEmpresa } from "@/app/services/empresaService";
import { administradorGlobal } from "@/app/services/permissaoService";

import {
    Usuario,
    UsuarioFormProps
} from "@/app/types/usuario";

import { Empresa } from "@/app/types/empresa";
import { RootState } from "@/app/redux/store";

import Link from "next/link";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useState, useEffect, FormEvent } from "react";
import { useSelector } from "react-redux";

export default function UsuarioForm(
    { usuarioExistente }: UsuarioFormProps
) {

    const router = useRouter();

    const usuarioLogado = useSelector(
        (state: RootState) => state.auth.usuario
    );

    const podeSelecionarEmpresa =
        administradorGlobal(usuarioLogado);

    const [usuario, setUsuario] = useState<Usuario>(

        usuarioExistente

            ? new Usuario(
                usuarioExistente.id,
                usuarioExistente.nome,
                usuarioExistente.email,
                usuarioExistente.status,
                usuarioExistente.cpf,
                "",
                usuarioExistente.role,
                usuarioExistente.empresa_id
            )

            : new Usuario(
                null,
                "",
                "",
                "ATIVO",
                "",
                "",
                "ROLE_USER",
                usuarioLogado?.empresa_id ?? null
            )
    );

    const [empresas, setEmpresas] =
        useState<Empresa[]>([]);

    const [carregandoEmpresas, setCarregandoEmpresas] =
        useState(true);

    const [erroEmpresas, setErroEmpresas] =
        useState(false);

    const [salvando, setSalvando] =
        useState(false);

    useEffect(() => {

        let ativo = true;

        const carregarEmpresas = async () => {

            try {

                const dados = await buscarListaEmpresa();

                if (ativo) {

                    setEmpresas(dados);
                }

            } catch {

                if (ativo) {

                    setErroEmpresas(true);
                }

            } finally {

                if (ativo) {

                    setCarregandoEmpresas(false);
                }
            }
        }

        carregarEmpresas();

        return () => {

            ativo = false;
        };

    }, []);

    const handlerChange = (

        campo:
            | "nome"
            | "email"
            | "cpf"
            | "senha"
            | "empresa_id",

        valor: string

    ) => {

        setUsuario(

            valorAnterior =>

                new Usuario(

                    valorAnterior.id,

                    campo === "nome"
                        ? valor
                        : valorAnterior.nome,

                    campo === "email"
                        ? valor
                        : valorAnterior.email,

                    valorAnterior.status,

                    campo === "cpf"
                        ? valor
                        : valorAnterior.cpf,

                    campo === "senha"
                        ? valor
                        : valorAnterior.senha,

                    valorAnterior.role,

                    campo === "empresa_id"

                        ? valor === ""
                            ? null
                            : Number(valor)

                        : valorAnterior.empresa_id
                )
        );
    }

    const handlerSalvar = async (
        event: FormEvent<HTMLFormElement>
    ) => {

        event.preventDefault();

        if (
            salvando ||
            carregandoEmpresas ||
            erroEmpresas
        ) {

            return;
        }

        const cpf = usuario.cpf.replace(/[.\s-]/g, "");

        const senha = usuario.senha ?? "";

        if (
            !usuario.nome.trim() ||
            !usuario.email.trim()
        ) {

            alert("Preencha todos os campos obrigatórios!");

            return;
        }

        if (!/^[0-9]{11}$/.test(cpf)) {

            alert("Informe um CPF com 11 números!");

            return;
        }

        if (!usuarioExistente || senha.length > 0) {

            if (senha.length < 8) {

                alert("A senha deve possuir pelo menos 8 caracteres!");

                return;
            }

            if (new TextEncoder().encode(senha).length > 72) {

                alert("A senha deve possuir no máximo 72 bytes!");

                return;
            }
        }

        const empresaId = usuarioExistente

            ? usuarioExistente.empresa_id ?? null

            : podeSelecionarEmpresa

                ? usuario.empresa_id ?? null

                : usuarioLogado?.empresa_id ?? null;

        const usuarioSalvar = new Usuario(

            usuario.id,

            usuario.nome.trim(),

            usuario.email.trim().toLowerCase(),

            usuario.status,

            cpf,

            senha,

            usuario.role,

            empresaId
        );

        try {

            setSalvando(true);

            if (usuarioExistente) {

                await atualizarUsuario(usuarioSalvar);

                alert("Usuário foi atualizado com sucesso!");

            } else {

                await salvarUsuario(usuarioSalvar);

                alert("Usuário foi salvo com sucesso!");
            }

            router.push("/usuarios");

        } catch (error) {

            if (axios.isAxiosError(error)) {

                if (error.response?.status === 409) {

                    alert("Usuário já cadastrado ou conflito de dados!");

                } else if (error.response?.status === 403) {

                    alert("Usuário sem permissão para esta operação!");

                } else if (error.response?.status === 400) {

                    alert("Verifique os dados informados!");

                } else if (error.response?.status === 404) {

                    alert("Usuário ou empresa não encontrada!");

                } else {

                    alert("Erro ao salvar o usuário!");
                }

            } else {

                alert("Erro ao salvar o usuário!");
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

                    Nome completo:

                </label>

                <input
                    name="nome"
                    value={usuario.nome}
                    onChange={(e) =>
                        handlerChange("nome", e.target.value)
                    }
                    required
                    placeholder="Nome completo do professor"
                    className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                />

            </div>

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    CPF:

                </label>

                <input
                    name="cpf"
                    value={usuario.cpf}
                    onChange={(e) =>
                        handlerChange("cpf", e.target.value)
                    }
                    required
                    maxLength={14}
                    inputMode="numeric"
                    placeholder="000.000.000-00"
                    className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                />

            </div>

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    E-mail:

                </label>

                <input
                    type="email"
                    name="email"
                    value={usuario.email}
                    onChange={(e) =>
                        handlerChange("email", e.target.value)
                    }
                    required
                    placeholder="email@email.com.br"
                    className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                />

            </div>

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    Senha:

                </label>

                <input
                    type="password"
                    name="senha"
                    value={usuario.senha ?? ""}
                    onChange={(e) =>
                        handlerChange("senha", e.target.value)
                    }
                    required={!usuarioExistente}
                    minLength={8}
                    autoComplete="new-password"
                    placeholder={
                        usuarioExistente
                            ? "Deixe em branco para manter"
                            : "Digite a senha"
                    }
                    className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                />

                {usuarioExistente && (

                    <p className="text-xs text-slate-500">

                        Preencha somente se desejar alterar a senha.

                    </p>

                )}

            </div>

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    Empresa:

                </label>

                <select
                    name="empresa_id"
                    value={usuario.empresa_id ?? ""}
                    onChange={(e) =>
                        handlerChange("empresa_id", e.target.value)
                    }
                    disabled={
                        !!usuarioExistente ||
                        !podeSelecionarEmpresa ||
                        carregandoEmpresas ||
                        erroEmpresas
                    }
                    className="border border-cyan-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 disabled:bg-slate-100"
                >

                    <option value="">

                        Sem vínculo institucional

                    </option>

                    {empresas.map((empresa) => (

                        <option
                            key={empresa.id}
                            value={empresa.id ?? ""}
                        >

                            {empresa.nomeFantasia}

                        </option>

                    ))}

                </select>

                {carregandoEmpresas && (

                    <p className="text-xs text-slate-500">

                        Carregando empresas...

                    </p>

                )}

                {erroEmpresas && (

                    <p className="text-xs text-red-600">

                        Erro ao carregar empresas. Atualize a página.

                    </p>

                )}

                {usuarioExistente && (

                    <p className="text-xs text-slate-500">

                        O vínculo institucional não pode ser alterado.

                    </p>

                )}

            </div>

            <div className="flex flex-col gap-1">

                <label className="text-sm font-medium text-purple-900">

                    Perfil:

                </label>

                <input
                    value="Professor"
                    readOnly
                    className="border border-cyan-200 rounded-lg px-3 py-2 bg-slate-100 text-slate-700"
                />

            </div>

            <div className="flex items-center justify-end gap-4 mt-2">

                <Link
                    href="/usuarios"
                    className="px-4 py-2 border-2 border-purple-900 text-purple-900 font-semibold rounded-lg hover:bg-purple-900 hover:text-white transition-colors"
                >

                    Cancelar

                </Link>

                <button
                    type="submit"
                    disabled={
                        salvando ||
                        carregandoEmpresas ||
                        erroEmpresas
                    }
                    className="px-4 py-2 bg-purple-900 hover:bg-purple-800 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >

                    {salvando ? "Salvando..." : "Salvar"}

                </button>

            </div>

        </form>

    );
}
