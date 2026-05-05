import { Component } from '@angular/core';
import { ReactiveFormsModule, FormGroup,  FormControl} from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { Auth } from '../../services/auth/auth';

@Component({
  selector: 'app-signup',
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './signup.html',
  styleUrl: './signup.css',
})
export class Signup {
  errorMessage!: String;

  constructor(
    private auth: Auth,
    private router: Router
  ){}

  signUpForm = new FormGroup({
    email: new FormControl(''),
    password: new FormControl('')
  });

  onSubmit() {
    const data = this.signUpForm.value;
    if (data){
      const {email, password} = this.signUpForm.value;
      this.auth.signUp(email!, password!)
      .then(({ error }) => {
      
        if (!error) {
          this.router.navigate(['/confirm_mail']);
          return;
        }
      
        this.errorMessage =
          error?.status === 429
            ? 'Trop de tentatives. Veuillez patienter quelques minutes.'
            : error?.message;
      
      })
      .catch(() => {
        this.errorMessage = 'Erreur serveur.';
      });
    }
  }

  signInWithGoogle() {
    this.auth.signInWithGoogle();
  }
}
