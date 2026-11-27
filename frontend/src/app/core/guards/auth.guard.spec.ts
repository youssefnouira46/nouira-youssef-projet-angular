import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
  const state = { url: '/admin/commandes' } as RouterStateSnapshot;
  const run = () => TestBed.runInInjectionContext(() => authGuard({} as ActivatedRouteSnapshot, state));

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  it('redirige vers /admin/login sans jeton', () => {
    const result = run();
    expect(result instanceof UrlTree).toBe(true);
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/admin/login?redirect=%2Fadmin%2Fcommandes');
  });

  it('autorise l’accès avec un jeton', () => {
    localStorage.setItem('greenbowl.token', 'jeton-test');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    expect(TestBed.inject(AuthService).isLoggedIn()).toBe(true);
    expect(run()).toBe(true);
  });
});
