import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

// Root component is intentionally minimal. All UI lives inside the lazy-loaded
// ShellComponent (header, layout, summary panel) so the initial bundle stays
// small and routing is the only concern here.
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `<router-outlet />`,
  styles: [':host { display: block; min-height: 100vh; }'],
})
export class App {}
