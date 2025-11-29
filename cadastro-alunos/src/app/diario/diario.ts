import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { BoletimService } from '../services/boletim.service';
import { Disciplina, Lancamento, Aula, Falta } from '../models/escola.model';

@Component({
  selector: 'app-diario',
  standalone: true,
  imports: [CommonModule, FormsModule],
 templateUrl: './diario.html',
  styleUrl: './diario.css'
})
export class Diario implements OnInit {
  
  disciplinaSelecionada: Disciplina | null = null;
  lancamentos: Lancamento[] = [];
  aulas: Aula[] = [];
  abaAtual: 'NOTAS' | 'AULAS' = 'NOTAS';
  
  novaAula = { data: '', observacoes: '', bimestre: 1 };
  aulaSelecionadaParaChamada: Aula | null = null;
  boletimSelecionado: any = null;
  
  lancamentoEmEdicao: Lancamento | null = null;
  bimestreEmEdicao: 'bimestre1' | 'bimestre2' | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private service: BoletimService
  ) {}

  ngOnInit() {
    // 1. Pega o ID da rota (ex: /diario/1)
    const id = Number(this.route.snapshot.paramMap.get('id'));
    
    if (id) {
      this.carregarDados(id);
    }
  }

  carregarDados(id: number) {
    // Busca info da disciplina (gambiarra: busca todas e filtra, ideal seria getById no backend)
    this.service.listarDisciplinas().subscribe(all => {
      this.disciplinaSelecionada = all.find(d => d.id === id) || null;
      
      if (this.disciplinaSelecionada) {
        this.carregarAlunos();
        this.carregarAulas();
      }
    });
  }

  voltar() {
    this.router.navigate(['/']); // Volta para home
  }

  // --- Lógica mantida do arquivo antigo ---
  
  carregarAlunos() {
    if (!this.disciplinaSelecionada?.id) return;
    this.service.getAlunos(this.disciplinaSelecionada.id).subscribe({
      next: (data: any[]) => {
        this.lancamentos = data.map(d => {
          const l: Lancamento = {
            idVinculo: d.id, situacaoBackend: d.situacao, aluno: d.aluno, disciplina: this.disciplinaSelecionada!,
            notas: { bimestre1: d.nota1Bim, bimestre2: d.nota2Bim },
            faltas: { bimestre1: this.gerarDiasDeFalta(d.faltas1Bim || 0), bimestre2: this.gerarDiasDeFalta(d.faltas2Bim || 0) },
            presencaTemp: true
          };
          this.calcularMedia(l);
          return l;
        });
      },
      error: () => alert("Erro ao carregar alunos.")
    });
  }

  // ... (Métodos auxiliares: gerarDiasDeFalta, contarFaltas, calcularMedia, abrirFaltas, fecharEditorFaltas) ...
  gerarDiasDeFalta(t:number): Falta[]{const d=[];for(let i=1;i<=20;i++)d.push({dia:i,falta:i<=t});return d;}
  contarFaltas(f:Falta[]):number{return f.filter(x=>x.falta).length;}
  calcularMedia(l:Lancamento){const n1=l.notas.bimestre1;const n2=l.notas.bimestre2;l.mediaFinal=(n1!=null&&n2!=null)?(n1+n2)/2:undefined;}
  abrirFaltas(l:Lancamento,b:'bimestre1'|'bimestre2'){this.lancamentoEmEdicao=l;this.bimestreEmEdicao=b;}
  
  fecharEditorFaltas() {
    if(this.lancamentoEmEdicao) this.salvarLancamento(this.lancamentoEmEdicao);
    this.lancamentoEmEdicao=null; this.bimestreEmEdicao=null;
  }

  salvarLancamento(l: Lancamento) {
    if (!l.aluno.id || !this.disciplinaSelecionada?.id) return;
    const idDisc = this.disciplinaSelecionada.id;
    this.calcularMedia(l);
    const d1 = { nota: l.notas.bimestre1, faltas: this.contarFaltas(l.faltas.bimestre1) };
    const d2 = { nota: l.notas.bimestre2, faltas: this.contarFaltas(l.faltas.bimestre2) };
    this.service.salvarNota1(l.aluno.id, idDisc, d1).subscribe(() => {
      this.service.salvarNota2(l.aluno.id, idDisc, d2).subscribe((res:any) => {
        l.situacaoBackend = res.situacao; alert("Salvo!");
      });
    });
  }

  carregarAulas() {
    if (!this.disciplinaSelecionada?.id) return;
    this.service.listarAulas(this.disciplinaSelecionada.id).subscribe(d => this.aulas = d);
  }

  criarAula() {
    if (!this.disciplinaSelecionada?.id) return;
    if (!this.novaAula.data) return alert("Preencha a data");
    this.service.criarAula(this.disciplinaSelecionada.id, this.novaAula).subscribe(() => {
      alert("Aula criada!"); this.carregarAulas(); this.novaAula = { data: '', observacoes: '', bimestre: 1 };
    });
  }

  iniciarChamada(aula: Aula) {
    this.aulaSelecionadaParaChamada = aula;
    this.lancamentos.forEach(l => l.presencaTemp = true);
  }

  finalizarChamada() {
    if (!this.aulaSelecionadaParaChamada?.id) return;
    const lista = this.lancamentos.map(l => ({ alunoId: l.aluno.id, falta: !l.presencaTemp }));
    this.service.salvarChamada(this.aulaSelecionadaParaChamada.id, lista).subscribe((msg) => {
      alert(msg);
      if (this.aulaSelecionadaParaChamada) this.aulaSelecionadaParaChamada.chamadaRealizada = true;
      this.aulaSelecionadaParaChamada = null;
      this.carregarAlunos();
    });
  }

  verBoletim(l: Lancamento) { this.service.getBoletim(l.aluno.id).subscribe(d => this.boletimSelecionado = d); }
  fecharBoletim() { this.boletimSelecionado = null; }
}