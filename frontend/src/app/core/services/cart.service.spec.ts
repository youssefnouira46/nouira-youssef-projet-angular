import { TestBed } from '@angular/core/testing';
import { makeSalad } from '../../testing/fixtures'; // Fonction utilitaire qui fabrique une fausse salade pour les tests
import { CART_KEY, CartService } from './cart.service';

// describe() regroupe tous les tests concernant CartService
describe('CartService', () => {
  // beforeEach() s'exécute automatiquement avant CHAQUE test it() pour repartir d'un état propre
  beforeEach(() => {
    localStorage.clear(); // Vide le stockage du navigateur
    TestBed.resetTestingModule(); // Détruit l'ancienne instance du service Singleton pour en créer une neuve
  });

  // Test 1 : Vérifie l'ajout et le cumul d'un même article
  it('ajoute une salade et cumule les quantités', () => {
    const cart = TestBed.inject(CartService); // Récupère une instance propre du service via l'injection de dépendances
    const salad = makeSalad(); // Crée une salade par défaut (id: 1)
    cart.add(salad); // Ajoute 1 salade
    cart.add(salad, 2); // Ajoute encore 2 fois la même salade
    expect(cart.items().length).toBe(1); // Il ne doit y avoir qu'une seule ligne dans le panier
    expect(cart.count()).toBe(3); // Mais le Signal calculé count() doit valoir 1 + 2 = 3
  });

  // Test 2 : Vérifie le calcul automatique du prix total via le Signal computed()
  it('calcule le total (computed)', () => {
    const cart = TestBed.inject(CartService);
    cart.add(makeSalad({ id: 1, price: 14.5 }), 2); // 2 x 14.5 = 29.0
    cart.add(makeSalad({ id: 2, price: 9.5 })); // 1 x 9.5 = 9.5
    expect(cart.total()).toBeCloseTo(38.5, 3); // Vérifie que 29.0 + 9.5 = 38.5 (avec tolérance de 3 décimales)
  });

  // Test 3 : Vérifie les règles métier (plafond à 10 unités et blocage des produits indisponibles)
  it('limite la quantité à 10 et refuse les salades indisponibles', () => {
    const cart = TestBed.inject(CartService);
    cart.add(makeSalad(), 8); // Ajoute 8 unités
    cart.add(makeSalad(), 8); // Essaie d'ajouter 8 de plus (total 16)
    expect(cart.count()).toBe(10); // Le service doit plafonner la quantité à MAX_QUANTITY (10)
    cart.add(makeSalad({ id: 2, is_available: false })); // Essaie d'ajouter une salade marquée indisponible
    expect(cart.items().length).toBe(1); // La salade indisponible doit être ignorée (toujours 1 seul article)
  });

  // Test 4 : Vérifie la suppression d'une ligne et le vidage complet
  it('retire une ligne et vide le panier', () => {
    const cart = TestBed.inject(CartService);
    cart.add(makeSalad({ id: 1 }));
    cart.add(makeSalad({ id: 2 }));
    cart.remove(1); // Supprime la salade d'ID 1
    expect(cart.items().map((i) => i.salad.id)).toEqual([2]); // Il ne doit rester que la salade d'ID 2
    cart.clear(); // Vide complètement le panier
    expect(cart.isEmpty()).toBe(true); // Le Signal calculé isEmpty() doit passer à true
  });

  // Test 5 : Vérifie la sauvegarde et la restauration depuis le localStorage
  it('persiste le panier dans localStorage et le restaure', () => {
    const first = TestBed.inject(CartService); // Première instance du service
    first.add(makeSalad({ id: 3 }), 2); // Ajoute 2 salades (ce qui déclenche la sauvegarde dans localStorage)
    expect(JSON.parse(localStorage.getItem(CART_KEY)!)[0].quantity).toBe(2); // Vérifie que le JSON est bien écrit dans localStorage

    TestBed.resetTestingModule(); // Simule un rechargement complet de la page (F5) en détruisant la mémoire
    const second = TestBed.inject(CartService); // Crée une nouvelle instance qui va lire le localStorage au démarrage
    expect(second.count()).toBe(2); // Vérifie que les 2 articles ont bien été restaurés
    expect(second.items()[0].salad.id).toBe(3); // Vérifie que c'est bien la salade d'ID 3
  });
});
