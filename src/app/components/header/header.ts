import { Component, OnInit, Inject, PLATFORM_ID, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ThemeService } from '../../services/theme/theme.service';
import { SidebarService } from '../../services/sidebar/sidebar.service';
import { NotificationService } from '../../services/notification/notification.service';
import { Auth } from '../../services/auth/auth';
import { Router } from '@angular/router';

@Component({
  selector: 'app-header',
  imports: [CommonModule, FormsModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header implements OnInit {
  userData: any = null;
  isProfileOpen = false;

  isPasswordModalOpen = false;
  currentPassword = '';
  newPassword = '';
  confirmPassword = '';
  passwordError = '';
  passwordSuccess = false;
  isSubmitting = false;

  constructor(
    public themeService: ThemeService,
    public sidebarService: SidebarService,
    private notificationService: NotificationService,
    private auth: Auth,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  async ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      const user = await this.auth.getUser();
      this.userData = this.auth.getUserMetadata(user);
    }
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  toggleProfile(): void {
    this.isProfileOpen = !this.isProfileOpen;
  }

  openPasswordModal(): void {
    this.isProfileOpen = false;
    this.isPasswordModalOpen = true;
    this.currentPassword = '';
    this.newPassword = '';
    this.confirmPassword = '';
    this.passwordError = '';
    this.passwordSuccess = false;
  }

  closePasswordModal(): void {
    this.isPasswordModalOpen = false;
  }

  async triggerForgotPassword(): Promise<void> {
    this.passwordError = '';
    this.passwordSuccess = false;

    let email = this.userData?.email;
    if (!email) {
      try {
        const user = await this.auth.getUser();
        email = user?.email;
      } catch (err) {
        this.passwordError = "Impossible de récupérer votre adresse email.";
        return;
      }
    }

    if (!email) {
      this.passwordError = "Adresse email introuvable.";
      return;
    }

    this.isSubmitting = true;
    try {
      const { error } = await this.auth.resetPasswordForEmail(email);
      this.ngZone.run(() => {
        if (error) {
          this.passwordError = error.message || "Erreur lors de l'envoi de l'e-mail de réinitialisation.";
        } else {
          this.notificationService.pushNotification('password', `Un e-mail de réinitialisation de mot de passe a été envoyé à ${email}.`);
          this.closePasswordModal();
        }
      });
    } catch (err) {
      this.ngZone.run(() => {
        this.passwordError = "Une erreur est survenue lors de l'envoi du mail.";
      });
    } finally {
      this.ngZone.run(() => {
        this.isSubmitting = false;
        this.cdr.detectChanges();
      });
    }
  }

  async submitPasswordChange(): Promise<void> {
    if (!this.currentPassword || !this.newPassword || !this.confirmPassword) {
      this.passwordError = 'Veuillez remplir tous les champs.';
      return;
    }
    
    if (this.newPassword !== this.confirmPassword) {
      this.passwordError = 'Les nouveaux mots de passe ne correspondent pas.';
      return;
    }
    
    if (this.newPassword.length < 6) {
      this.passwordError = 'Le mot de passe doit contenir au moins 6 caractères.';
      return;
    }

    this.passwordError = '';
    this.passwordSuccess = false;
    this.isSubmitting = true;

    try {
      const { error } = await this.auth.updatePassword(this.newPassword, this.currentPassword);
      
      this.ngZone.run(() => {
        if (error) {
          this.passwordError = error.message || 'Erreur lors de la modification. Veuillez réessayer.';
        } else {
          this.passwordSuccess = true;
          this.notificationService.pushNotification('password', 'Votre mot de passe a été modifié avec succès.');
          this.closePasswordModal();
          setTimeout(() => {
            this.passwordSuccess = false;
            this.cdr.detectChanges();
          }, 3000);
        }
      });
    } catch (err) {
      this.ngZone.run(() => {
        this.passwordError = 'Une erreur inattendue est survenue.';
      });
    } finally {
      this.ngZone.run(() => {
        this.isSubmitting = false;
        this.cdr.detectChanges();
      });
    }
  }

  async logout() {
    await this.auth.signOut();
    this.router.navigate(['/signin']);
  }

  get isDarkMode(): boolean {
    return this.themeService.isDarkMode;
  }
}
