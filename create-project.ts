import { Component, OnInit, signal } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { User } from '../../models/user';
import { ProjectRequest } from '../../models/project';
import { UserService } from '../../services/user-service';
import { ProjectService } from '../../services/project-service';

// today's date as yyyy-MM-dd (same format the date picker gives)
function getToday(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return now.getFullYear() + '-' + month + '-' + day;
}

// custom rule: start date can't be in the past
function notBeforeToday(control: AbstractControl): ValidationErrors | null {
  if (control.value && control.value < getToday()) {
    return { pastDate: true };
  }
  return null;
}

// custom rule on the whole form: end date can't be before start date
function endAfterStart(form: AbstractControl): ValidationErrors | null {
  const start = form.get('startDate')?.value;
  const end = form.get('endDate')?.value;
  if (start && end && end < start) {
    return { endBeforeStart: true };
  }
  return null;
}

@Component({
  selector: 'app-create-project',
  standalone: false,
  templateUrl: './create-project.html',
  styleUrl: './create-project.css'
})
export class CreateProject implements OnInit {

  today = getToday();                 // used as min date in the date picker
  owners = signal<User[]>([]);        // users with project owner role
  saving = signal(false);             // true while the api call is running
  errorMessage = signal('');

  projectForm = new FormGroup({
    // letters, numbers, spaces and only - / | . allowed
    projectName: new FormControl('', [Validators.required, Validators.maxLength(150),
      Validators.pattern(/^[A-Za-z0-9][A-Za-z0-9 \-\/|.]*$/)]),
    projectOwner: new FormControl<number | null>(null, [Validators.required]),
    startDate: new FormControl('', [Validators.required, notBeforeToday]),
    endDate: new FormControl('', [Validators.required])
  }, { validators: endAfterStart });

  constructor(private userService: UserService,
              private projectService: ProjectService,
              private router: Router) {}

  ngOnInit(): void {
    // fill the owner dropdown, and select the logged in owner by default
    this.userService.getAllUsers().subscribe(users => {
      this.owners.set(users.filter(u => u.role === 'PROJECT_OWNER'));
      const loggedIn = this.userService.getLoggedInUser();
      if (loggedIn) {
        this.projectForm.controls.projectOwner.setValue(loggedIn.userId);
      }
    });
  }

  onCreate(): void {
    this.saving.set(true);
    this.errorMessage.set('');

    const data = this.projectForm.value as ProjectRequest;

    this.projectService.createProject(data).subscribe({
      next: () => {
        this.saving.set(false);
        this.router.navigate(['/owner-dashboard']);
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        this.errorMessage.set(err.error?.message || 'Could not create project');
      }
    });
  }

  onReset(): void {
    this.projectForm.reset();
    this.errorMessage.set('');
  }
}