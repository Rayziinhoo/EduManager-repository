
export class Empresa {

    constructor(

        public id: number | null,

        public razaoSocial: string,

        public nomeFantasia: string,

        public cnpj: string

    ) {}

}

export interface EmpresaFormProps {

    empresaExistente?: Empresa

}

export interface EmpresaRequest {

    razaoSocial: string;

    nomeFantasia: string;

    cnpj: string;

}
