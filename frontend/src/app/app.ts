import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { CartService } from './core/services/cart.service';
import { CartDrawerComponent } from './features/cart/cart-drawer.component';
import { ToastComponent } from './shared/components/toast.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ToastComponent, CartDrawerComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  cart = inject(CartService);
  auth = inject(AuthService);
}