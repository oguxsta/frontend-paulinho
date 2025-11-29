
export interface Professor {
  id?: number;
  matricula: string;
  nome: string;
  cpf: string;
  dtAdmissao?: string;
}

export interface Disciplina {
  id?: number;
  codigo: string;
  descricao: string;
  professor: Professor;
  ementa?: string;
}

export interface Aluno {
  id: number;
  ra: string;
  nome: string;
  cpf: string;
  dtNascimento?: string;
  curso?: string;
}

// --- MODELOS PARA O LANÇAMENTO ---

export interface Falta {
  dia: number;
  falta: boolean; // true = faltou
}

export interface Lancamento {
  idVinculo?: number;
  situacaoBackend?: string;
  aluno: Aluno;
  disciplina: Disciplina;
  notas: { bimestre1: number | null; bimestre2: number | null; };
  faltas: { bimestre1: Falta[]; bimestre2: Falta[]; };
  mediaFinal?: number;
  presencaTemp?: boolean; 
}
// Modelo para o Backend (Aulas)
export interface Aula {
  id?: number;
  data: string;
  observacoes: string;
  chamadaRealizada?: boolean;
  bimestre: number;

}