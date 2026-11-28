import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <div class="empty">
      <h1>Page not found</h1>
      <p>The page you were looking for isn’t in the library.</p>
      <a class="btn" routerLink="/">Back to home</a>
    </div>
  `,
})
export class NotFound {}
