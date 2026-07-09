import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'lobby',
    pathMatch: 'full',
  },
  {
    path: 'lobby',
    loadComponent: () =>
      import('./lobby/lobby.component').then(m => m.LobbyComponent),
    title: 'Vòng Quay May Mắn – Thiết lập',
  },
  {
    path: 'lucky-wheel',
    loadComponent: () =>
      import('./lucky-wheel/lucky-wheel.component').then(
        m => m.LuckyWheelComponent
      ),
    title: 'Vòng Quay May Mắn',
  },
  {
    path: '**',
    redirectTo: 'lobby',
  },
];
