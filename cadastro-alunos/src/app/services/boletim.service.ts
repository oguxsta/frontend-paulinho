import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
// CORREÇÃO: Removemos DiarioClasseRow e mantemos apenas os que existem
import { Disciplina, Aula } from '../models/escola.model';

@Injectable({
  providedIn: 'root'
})
export class BoletimService {

  // Endereços da API Java
  private apiAlunoUrl = 'http://localhost:8080/api/aluno';
  private apiAulaUrl  = 'http://localhost:8080/api/aula';
  private apiDiscUrl  = 'http://localhost:8080/api/disciplina';

  constructor(private http: HttpClient) { }

  // --- DISCIPLINAS ---
  listarDisciplinas(): Observable<Disciplina[]> {
    return this.http.get<Disciplina[]>(this.apiDiscUrl);
  }

  // --- ALUNOS E NOTAS ---
  // CORREÇÃO: Mudamos para any[] porque o dado vem "cru" do backend
  // e nós convertemos para 'Lancamento' dentro do app.ts
  getAlunos(idDisciplina: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiAlunoUrl}/disciplina/${idDisciplina}/matriculados`);
  }

  salvarNota1(idAluno: number, idDisciplina: number, dados: any): Observable<any> {
    return this.http.put(`${this.apiAlunoUrl}/${idAluno}/disciplina/${idDisciplina}/1bim`, dados);
  }

  salvarNota2(idAluno: number, idDisciplina: number, dados: any): Observable<any> {
    return this.http.put(`${this.apiAlunoUrl}/${idAluno}/disciplina/${idDisciplina}/2bim`, dados);
  }

  // --- AULAS E CHAMADA ---
  listarAulas(idDisciplina: number): Observable<Aula[]> {
    return this.http.get<Aula[]>(`${this.apiAulaUrl}/disciplina/${idDisciplina}`);
  }

  criarAula(idDisciplina: number, dados: any): Observable<Aula> {
    return this.http.post<Aula>(`${this.apiAulaUrl}/disciplina/${idDisciplina}`, dados);
  }

  salvarChamada(idAula: number, listaPresenca: any[]): Observable<string> {
    // O backend retorna texto simples, por isso responseType: 'text'
    return this.http.post(`${this.apiAulaUrl}/${idAula}/chamada`, listaPresenca, { responseType: 'text' });
  }

  // --- BOLETIM ---
  getBoletim(idAluno: number): Observable<any> {
    return this.http.get<any>(`${this.apiAlunoUrl}/${idAluno}/boletim`);
  }
}