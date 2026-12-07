import { FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms'
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../services/auth.service';
@Component({
  selector: 'app-login-page',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './login-page.component.html',
})
export class LoginPageComponent  {

  fb = inject(FormBuilder);
  errorMessage = signal('');
  isPosting = signal(false);
  router = inject(Router);

  authService = inject(AuthService);
  private errorTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.errorTimer));
  }

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  onSubmit() {
    if( this.loginForm.invalid ) {
      this.showError('Por favor revise la información ingresada.');
      return;
    }
    const {email = '' , password = ''} = this.loginForm.value;

    clearTimeout(this.errorTimer);
    this.errorMessage.set('');
    this.isPosting.set(true);
    this.authService
    .login(email!, password!)
    .pipe(finalize(() => this.isPosting.set(false)))
    .subscribe((isAuthenticated) => {
      if (isAuthenticated) {
        this.router.navigateByUrl('/home')
        return;
      }

      this.showError(this.authService.authError() || 'Por favor revise la información ingresada.');
    })
  }

  private showError(message: string) {
    clearTimeout(this.errorTimer);
    this.errorMessage.set(message);
    this.errorTimer = setTimeout(() => this.errorMessage.set(''), 4000);
  }
}
