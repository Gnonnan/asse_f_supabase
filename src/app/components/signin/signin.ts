import { Component } from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms'
import { Auth } from '../../services/auth/auth';
import { RouterLink, Router } from '@angular/router';

@Component({
  selector: 'app-auth',
  imports: [
    ReactiveFormsModule,
    RouterLink,
  ],
  templateUrl: './signin.html',
  styleUrl: './signin.css',
})
export class Signin {

  constructor(
    private auth: Auth,
    private router: Router
  ) {}

  signInForm = new FormGroup({
    email: new FormControl(''),
    password: new FormControl('')
  });

  onSubmit() {
    const data = this.signInForm.value;
    if (data){
      const {email, password} = this.signInForm.value;
      this.auth.signIn(email!, password!)
      .then(async ({ error }) => {
      
        if (!error) {
          await this.auth.waitForSession();

          this.router.navigate(['/acceuil']);
        }
      
      });
    }
  }

  signInWithGoogle() {
    this.auth.signInWithGoogle();
  }
}
