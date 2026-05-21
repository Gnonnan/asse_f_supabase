import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Auth } from '../../services/auth/auth';
import { NotificationService } from '../../services/notification/notification.service';
import { Router, RouterLink } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-reset-password',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    CommonModule
  ],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.css',
})
export class ResetPassword implements OnInit {
  resetForm = new FormGroup({
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    confirmPassword: new FormControl('', [Validators.required])
  });

  isSubmitting = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private auth: Auth,
    private notificationService: NotificationService,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit() {
    // Supabase automatically handles the token exchange when redirected from email
    // The session is set via the URL hash fragment
    if (isPlatformBrowser(this.platformId)) {
      // Give Supabase time to process the token from the URL
      setTimeout(async () => {
        const session = await this.auth.waitForSession();
        if (!session) {
          this.errorMessage = 'Le lien de réinitialisation est invalide ou expiré. Veuillez en demander un nouveau.';
        }
      }, 1000);
    }
  }

  async onSubmit() {
    const { password, confirmPassword } = this.resetForm.value;

    if (!password || !confirmPassword) {
      this.errorMessage = 'Veuillez remplir tous les champs.';
      return;
    }

    if (password !== confirmPassword) {
      this.errorMessage = 'Les mots de passe ne correspondent pas.';
      return;
    }

    if (password.length < 6) {
      this.errorMessage = 'Le mot de passe doit contenir au moins 6 caractères.';
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    try {
      const { error } = await this.auth.updatePassword(password);

      if (error) {
        this.errorMessage = error.message || 'Erreur lors de la réinitialisation. Veuillez réessayer.';
      } else {
        this.successMessage = 'Votre mot de passe a été réinitialisé avec succès !';
        this.notificationService.pushNotification('password', 'Votre mot de passe a été réinitialisé avec succès.');
        
        // Redirect to dashboard after delay
        setTimeout(() => {
          this.router.navigate(['/acceuil']);
        }, 2000);
      }
    } catch (err) {
      this.errorMessage = 'Une erreur inattendue est survenue.';
    } finally {
      this.isSubmitting = false;
    }
  }
}
