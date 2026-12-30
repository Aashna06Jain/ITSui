import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { UserService } from '../../services/user-service';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  // form fields (filled by ngModel)
  email = '';
  password = '';
  role = '';

  // shown under the form if login fails
  errorMessage = '';

  constructor(private userService: UserService, private router: Router) {}

  // called when the login button is clicked
  onLogin(): void {
    this.errorMessage = '';

    this.userService.login({ email: this.email, password: this.password }).subscribe({
      next: (user) => {
        // backend only checks email + password, so we check the role here
        if (user.role !== this.role) {
          this.errorMessage = 'Selected role does not match this account';
          return;
        }

        this.userService.saveLoggedInUser(user);

        // send the user to their own dashboard
        if (user.role === 'PROJECT_OWNER') {
          this.router.navigate(['/owner-dashboard']);
        } else {
          this.router.navigate(['/assignee-dashboard']);
        }
      },
      error: (err: HttpErrorResponse) => {
        // show the message sent by our backend's exception handler
        this.errorMessage = err.error?.message || 'Login failed, please try again';
      }
    });
  }
}