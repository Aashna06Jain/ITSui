import { Component, OnInit, signal } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { User } from '../../models/user';
import { Project } from '../../models/project';
import { IssueRequest } from '../../models/issue';
import { UserService } from '../../services/user-service';
import { IssueService } from '../../services/issue-service';

// custom rule: story point must be a prime number (2, 3, 5, 7, 11...)
function primeNumber(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (value === null || value === '') {
    return null;   // empty is allowed, field is optional
  }
  const num = Number(value);
  if (!Number.isInteger(num) || num < 2) {
    return { notPrime: true };
  }
  // check if any number from 2 up to its square root divides it
  for (let i = 2; i * i <= num; i++) {
    if (num % i === 0) {
      return { notPrime: true };
    }
  }
  return null;
}

@Component({
  selector: 'app-create-issue',
  standalone: false,
  templateUrl: './create-issue.html',
  styleUrl: './create-issue.css'
})
export class CreateIssue implements OnInit {

  projects = signal<Project[]>([]);    // owner's projects for the dropdown
  assignees = signal<User[]>([]);      // users with assignee role
  saving = signal(false);              // true while the api call is running
  errorMessage = signal('');

  issueForm = new FormGroup({
    summary: new FormControl('', [Validators.required, Validators.maxLength(150),
      Validators.pattern(/^[A-Za-z0-9][A-Za-z0-9 \-\/|.]*$/)]),
    type: new FormControl('', [Validators.required]),
    project: new FormControl<number | null>(null, [Validators.required]),
    description: new FormControl('', [Validators.maxLength(500)]),
    priority: new FormControl('', [Validators.required]),
    assignee: new FormControl<number | null>(null, [Validators.required]),
    tags: new FormControl('', [Validators.maxLength(100)]),
    storyPoint: new FormControl<number | null>(null, [primeNumber]),
    // only whole numbers like 1, 2, 3
    sprint: new FormControl('', [Validators.pattern(/^[1-9][0-9]*$/)]),
    status: new FormControl('')
  });

  constructor(private userService: UserService,
              private issueService: IssueService,
              private router: Router) {}

  ngOnInit(): void {
    const owner = this.userService.getLoggedInUser();
    if (!owner) return;

    this.userService.getUserProjects(owner.userId)
      .subscribe(projects => this.projects.set(projects));

    this.userService.getAllUsers()
      .subscribe(users => this.assignees.set(users.filter(u => u.role === 'ASSIGNEE')));
  }

  onCreate(): void {
    const owner = this.userService.getLoggedInUser();
    if (!owner) return;

    this.saving.set(true);
    this.errorMessage.set('');

    // form values + the logged in owner as createdBy (... copies all form fields)
    const data = { ...this.issueForm.value, createdBy: owner.userId } as IssueRequest;

    this.issueService.createIssue(data).subscribe({
      next: () => {
        this.saving.set(false);
        this.router.navigate(['/owner-dashboard']);
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        this.errorMessage.set(err.error?.message || 'Could not create issue');
      }
    });
  }

  onReset(): void {
    this.issueForm.reset();
    this.errorMessage.set('');
  }
}