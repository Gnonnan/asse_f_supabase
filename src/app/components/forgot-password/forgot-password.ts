import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Auth } from '../../services/auth/auth';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-forgot-password',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    CommonModule
  ],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.css',
})
export class ForgotPassword {
  forgotForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email])
  });

  isSubmitting = false;
  successMessage = '';
  errorMessage = '';

  constructor(private auth: Auth) {}

  async onSubmit() {
    if (this.forgotForm.invalid) {
      this.errorMessage = 'Veuillez entrer une adresse email valide.';
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    try {
      const email = this.forgotForm.value.email!;
      const { error } = await this.auth.resetPasswordForEmail(email);

      if (error) {
        this.errorMessage = error.message || 'Une erreur est survenue. Veuillez réessayer.';
      } else {
        this.successMessage = 'Un lien de réinitialisation a été envoyé à votre adresse email. Vérifiez votre boîte de réception.';
      }
    } catch (err) {
      this.errorMessage = 'Une erreur inattendue est survenue.';
    } finally {
      this.isSubmitting = false;
    }
  }
}
