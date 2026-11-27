 import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

/** Transforme la réponse d'erreur de l'API en message lisible en français. */
export function readableMessage(err: HttpErrorResponse): string {
  const detail = err.error?.detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    const loc = detail[0]?.loc;
    const field = Array.isArray(loc) ? loc[loc.length - 1] : '';
    return `Données invalides${field ? ` (champ « ${field} »)` : ''}. Vérifiez le formulaire.`;
  }
  return 'Une erreur est survenue.';
}

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const toast = inject(ToastService);
  const isLogin = req.url.endsWith('/auth/login');

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 && isLogin) {
        // identifiants incorrects : le formulaire de connexion affiche lui-même le message
      } else if (err.status === 401) {
        auth.logout(); // 401 : déconnexion + redirection
        toast.error('Session expirée : veuillez vous reconnecter.');
      } else if (err.status === 400 || err.status === 409 || err.status === 422) {
        toast.error(readableMessage(err));
      } else if (err.status === 0) {
        toast.error('Serveur injoignable. Vérifiez votre connexion.');
      } else {
        toast.error('Erreur serveur. Réessayez dans un instant.');
      }
      return throwError(() => err);
    }),
  );
};
