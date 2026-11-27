import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  template: `
    <div class="empty">
      <svg width="96" height="72" viewBox="0 0 96 72" aria-hidden="true">
        <path d="M8 30h80a40 36 0 0 1-80 0z" fill="var(--lime)" />
        <circle cx="34" cy="26" r="10" fill="#2e9e5b" opacity=".85" />
        <circle cx="54" cy="22" r="11" fill="#f2683c" opacity=".85" />
        <circle cx="70" cy="28" r="8" fill="#2e9e5b" opacity=".6" />
      </svg>
      <h3>{{ title }}</h3>
      <p class="mu">{{ message }}</p>
      <ng-content />
    </div>
  `,
})
export class EmptyStateComponent {
  @Input() title = 'Rien à afficher';
  @Input() message = '';
}
