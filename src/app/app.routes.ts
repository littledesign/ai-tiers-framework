import { Routes } from '@angular/router';

// Lazy-load each top-level route to keep the initial bundle small. The
// assessment is the default landing experience; comparison and admin are
// secondary, less-frequently-used views.
export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/shell/shell.component').then((m) => m.ShellComponent),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/assessment/assessment.component').then(
            (m) => m.AssessmentComponent,
          ),
        title: 'AI Usage Tiers — Assessment',
      },
      {
        path: 'compare',
        loadComponent: () =>
          import('./features/tier-comparison/tier-comparison.component').then(
            (m) => m.TierComparisonComponent,
          ),
        title: 'Compare Tiers',
      },
      {
        path: 'admin',
        loadComponent: () =>
          import('./features/admin/admin.component').then((m) => m.AdminComponent),
        title: 'Admin — Usage History',
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
