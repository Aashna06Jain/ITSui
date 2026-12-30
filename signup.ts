import { Component } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { UserService } from '../../services/user-service';
import { SignupRequest } from '../../models/user';

@Component({
  selector: 'app-signup',
  standalone: false,
  templateUrl: './signup.html',
  styleUrl: './signup.css'
})
export class Signup {

  // the whole form with its fields and rules
  signupForm = new FormGroup({
    // must start with a letter, so blank / only spaces is not allowed
    name: new FormControl('', [Validators.required, Validators.pattern(/^[A-Za-z][A-Za-z ]*$/)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    // must be a link to an image file
    profile: new FormControl('', [Validators.required, Validators.pattern(/^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i)]),
    role: new FormControl('', [Validators.required])
  });

  successMessage = '';
  errorMessage = '';

  constructor(private userService: UserService) {}

  onSignup(): void {
    this.successMessage = '';
    this.errorMessage = '';

    // form values have the same names as SignupRequest
    const data = this.signupForm.value as SignupRequest;

    this.userService.signup(data).subscribe({
      next: (res) => {
        this.successMessage = res.message;   // "Your account is created successfully"
        this.signupForm.reset({ role: '' });
      },
      error: (err: HttpErrorResponse) => {
        // e.g. 409 when email already exists
        this.errorMessage = err.error?.message || 'Sign up failed, please try again';
      }
    });
  }
}