import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CATEGORY_LABELS, Category, SaladInput } from '../../core/models/models';
import { SaladService } from '../../core/services/salad.service';
import { ToastService } from '../../core/services/toast.service';

/** Validateur personnalisé : l'URL d'image, si elle est remplie, doit commencer par http(s):// ou /. */
export const imageUrl: ValidatorFn = (control) => {
  const v = (control.value ?? '').trim();
  return !v || /^(https?:\/\/|\/)/.test(v) ? null : { imageUrl: true };
};

@Component({
  selector: 'app-salad-form',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="container">
      <a routerLink="/admin/salades" class="back">← Retour à la liste</a>
      <form class="card pad box" [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <h1>{{ editId() ? 'Modifier la salade' : 'Nouvelle salade' }}</h1>

        <label for="name">Nom</label>
        <input id="name" formControlName="name" [class.invalid]="invalid('name')" />
        @if (invalid('name')) { <p class="error">Le nom est obligatoire (2 caractères minimum).</p> }

        <label for="description">Description</label>
        <textarea id="description" rows="3" formControlName="description"></textarea>

        <div class="two">
          <div>
            <label for="category">Catégorie</label>
            <select id="category" formControlName="category">
              @for (c of categories; track c.value) { <option [value]="c.value">{{ c.label }}</option> }
            </select>
          </div>
          <div>
            <label for="price">Prix (TND)</label>
            <input id="price" type="number" step="0.001" min="0" formControlName="price" [class.invalid]="invalid('price')" />
            @if (invalid('price')) { <p class="error">Saisissez un prix supérieur à 0.</p> }
          </div>
          <div>
            <label for="calories">Calories (kcal)</label>
            <input id="calories" type="number" min="0" formControlName="calories" [class.invalid]="invalid('calories')" />
            @if (invalid('calories')) { <p class="error">Saisissez un nombre de calories (0 ou plus).</p> }
          </div>
        </div>

        <label for="image_url">Image (URL, facultatif)</label>
        <input id="image_url" formControlName="image_url" placeholder="/salads/ma-photo.jpg" [class.invalid]="invalid('image_url')" />
        @if (invalid('image_url')) { <p class="error">L’URL doit commencer par http://, https:// ou /.</p> }

        <label class="check"><input type="checkbox" formControlName="is_available" /> Disponible à la commande</label>

        <div class="row end">
          <a routerLink="/admin/salades" class="btn outline">Annuler</a>
          <button type="submit" class="btn" [disabled]="saving()">{{ saving() ? 'Enregistrement…' : 'Enregistrer' }}</button>
        </div>
      </form>
    </div>
  `,
  styles: `
    .back { display: inline-block; margin: 20px 0 14px; text-decoration: none; font-weight: 600; }
    .box { max-width: 640px; padding: 32px; }
    h1 { font-size: 28px; }
    .two { display: grid; gap: 14px; grid-template-columns: repeat(3, 1fr); }
    @media (max-width: 640px) { .two { grid-template-columns: 1fr; } }
  `,
})
export class SaladFormComponent implements OnInit {
  private fb = inject(FormBuilder).nonNullable;
  private service = inject(SaladService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toast = inject(ToastService);

  categories = (Object.keys(CATEGORY_LABELS) as Category[]).map((value) => ({ value, label: CATEGORY_LABELS[value] }));
  editId = signal<number | null>(null);
  saving = signal(false);

  form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    description: [''],
    category: ['classic' as Category, Validators.required],
    price: [0, [Validators.required, Validators.min(0.001)]],
    calories: [0, [Validators.required, Validators.min(0)]],
    image_url: ['', imageUrl],
    is_available: [true],
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id'); // paramètre de route (mode modification)
    if (id) {
      this.editId.set(Number(id));
      this.service.get(Number(id)).subscribe({
        next: (s) => this.form.patchValue({ ...s, image_url: s.image_url ?? '' }),
        error: () => this.router.navigate(['/admin/salades']),
      });
    }
  }

  invalid(name: 'name' | 'price' | 'calories' | 'image_url'): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || c.dirty);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const input: SaladInput = { ...v, name: v.name.trim(), image_url: v.image_url.trim() || null };
    const id = this.editId();
    this.saving.set(true);
    const request = id ? this.service.update(id, input) : this.service.create(input);
    request.subscribe({
      next: (s) => {
        this.toast.show(`« ${s.name} » enregistrée`);
        this.router.navigate(['/admin/salades']);
      },
      error: () => this.saving.set(false), // 409 / 422 : message affiché par l'intercepteur
    });
  }
}
