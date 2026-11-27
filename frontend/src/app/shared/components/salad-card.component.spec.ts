import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router'; // Nécessaire car le composant utilise [routerLink]
import { makeSalad } from '../../testing/fixtures';
import { SaladCardComponent } from './salad-card.component';

// describe() regroupe tous les tests visuels et interactifs de SaladCardComponent
describe('SaladCardComponent', () => {
  let fixture: ComponentFixture<SaladCardComponent>; // Enveloppe Angular permettant de piloter le composant en test
  let el: HTMLElement; // Élément DOM réel (HTML) généré par le composant

  // Fonction utilitaire pour créer le composant avec une salade de test et rafraîchir son HTML
  function create(overrides = {}) {
    fixture = TestBed.createComponent(SaladCardComponent); // Instancie le composant en mémoire
    fixture.componentRef.setInput('salad', makeSalad(overrides)); // Simule le parent qui passe la donnée via @Input() salad
    fixture.detectChanges(); // Force Angular à exécuter le rendu HTML et les pipes
    el = fixture.nativeElement; // Récupère le HTML généré pour pouvoir l'inspecter
  }

  // Configure l'environnement de test avant chaque scénario en important le composant Standalone et un faux routeur
  beforeEach(() => TestBed.configureTestingModule({ imports: [SaladCardComponent], providers: [provideRouter([])] }));

  // Test 1 : Vérifie l'affichage des textes et l'exécution du TndPipe dans le template
  it('affiche le nom, le prix formaté et la catégorie', () => {
    create(); // Crée la carte avec les valeurs par défaut de makeSalad()
    expect(el.querySelector('.salad-name')?.textContent).toContain('César poulet'); // Vérifie le titre affiché
    expect(el.querySelector('.price')?.textContent).toContain('14,500 TND'); // Vérifie que le pipe | tnd a bien formaté 14.5
    expect(el.querySelector('.tag')?.textContent).toContain('Protéinées'); // Vérifie la traduction de la catégorie
  });

  // Test 2 : Vérifie le choix automatique de l'image (SVG par défaut vs URL personnalisée)
  it('utilise l’illustration par défaut, ou image_url si renseignée', () => {
    create({ id: 2 }); // Sans image_url : calcule (2 % 6) + 1 = bowl-3.svg
    expect(el.querySelector('img')?.getAttribute('src')).toBe('/salads/bowl-3.svg');
    create({ image_url: '/salads/ma-photo.jpg' }); // Avec image_url explicite
    expect(el.querySelector('img')?.getAttribute('src')).toBe('/salads/ma-photo.jpg');
  });

  // Test 3 : Vérifie la communication Enfant -> Parent via @Output() add
  it('émet la salade quand on clique sur « Ajouter »', () => {
    create();
    const emitted: unknown[] = []; // Tableau espion pour capturer ce que l'enfant émet
    fixture.componentInstance.add.subscribe((s) => emitted.push(s)); // S'abonne à l'événement @Output() add
    el.querySelector<HTMLButtonElement>('button.btn')!.click(); // Simule un clic utilisateur sur le bouton Ajouter
    expect(emitted.length).toBe(1); // Vérifie que l'événement a été déclenché 1 fois
    expect((emitted[0] as { name: string }).name).toBe('César poulet'); // Vérifie que l'objet Salad a bien été transmis
  });

  // Test 4 : Vérifie le comportement visuel (@if et [disabled]) quand la salade est en rupture
  it('désactive le bouton si la salade est indisponible', () => {
    create({ is_available: false }); // Simule une salade indisponible
    expect(el.querySelector<HTMLButtonElement>('button.btn')!.disabled).toBe(true); // Le bouton doit être grisé/désactivé
    expect(el.textContent).toContain('Indisponible'); // Le badge @if (!salad.is_available) doit apparaître
  });
});
