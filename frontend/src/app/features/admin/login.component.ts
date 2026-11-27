import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  template: `
    <div class="container">
      <form class="card pad box" [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <h1>Espace administrateur</h1>
        <p class="mu">Connectez-vous pour gérer le menu et les commandes.</p>

        <label for="email">Email</label>
        <input id="email" type="email" formControlName="email" autocomplete="username" [class.invalid]="invalid('email')" />
        @if (invalid('email')) { <p class="error">Saisissez une adresse email valide.</p> }

        <label for="password">Mot de passe</label>
        <input id="password" type="password" formControlName="password" autocomplete="current-password" [class.invalid]="invalid('password')" />
        @if (invalid('password')) { <p class="error">Le mot de passe est obligatoire.</p> }

        @if (failed()) { <p class="error" role="alert">Email ou mot de passe incorrect.</p> }
        <button type="submit" class="btn full" [disabled]="loading()">{{ loading() ? 'Connexion…' : 'Se connecter' }}</button>
      </form>
    </div>
  `,
  styles: `
    .box { max-width: 420px; margin: 50px auto 0; padding: 32px; }
    h1 { font-size: 28px; margin-bottom: 4px; }
    .full { width: 100%; margin-top: 22px; }
  `,
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private fb = inject(FormBuilder).nonNullable;

  loading = signal(false);
  failed = signal(false);
  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  invalid(name: 'email' | 'password'): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || c.dirty);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.failed.set(false);
    const { email, password } = this.form.getRawValue();
    this.auth.login(email.trim(), password).subscribe({
      next: () => {
        this.loading.set(false);
        const redirect = this.route.snapshot.queryParamMap.get('redirect');
        this.router.navigateByUrl(redirect && redirect.startsWith('/admin') ? redirect : '/admin/salades');
      },
      error: () => {
        this.loading.set(false);
        this.failed.set(true);
      },
    });
  }
}
