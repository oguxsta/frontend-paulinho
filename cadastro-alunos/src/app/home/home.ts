import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { BoletimService } from '../services/boletim.service';
import { Disciplina } from '../models/escola.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.html',
  styleUrl: './home.css'
})

export class Home implements OnInit {
  disciplinas: Disciplina[] = [];

  constructor(private service: BoletimService, private router: Router) {}

  ngOnInit() {
    this.service.listarDisciplinas().subscribe({
      next: (res) => this.disciplinas = res,
      error: () => alert("Erro ao carregar disciplinas.")
    });
  }

  abrirDiario(id?: number) {
    if (id) {
      // Navegação via Rota: Passa o ID na URL
      this.router.navigate(['/diario', id]);
    }
  }
}