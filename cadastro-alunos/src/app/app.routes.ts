import { Routes } from '@angular/router';
import { Home } from './home/home';
import { Diario } from './diario/diario';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'diario/:id', component: Diario } 
];