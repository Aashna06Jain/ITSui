import { Component, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Issue, IssueUpdateRequest } from '../../models/issue';
import { User } from '../../models/user';
import { Project } from '../../models/project';
import { IssueService } from '../../services/issue-service';
import { UserService } from '../../services/user-service';

@Component({
  selector: 'app-edit-issue',
  standalone: false,
  templateUrl: './edit-issue.html',
  styleUrl: './edit-issue.css'
})
export class EditIssue implements OnInit {

  issueId = 0;
  originalIssue: Issue | null = null;   // kept so reset can bring the old values back
  projects = signal<Project[]>([]);
  assignees = signal<User[]>([]);
  saving = signal(false);
  errorMessage = signal('');

  editForm = new FormGroup({
    summary: new FormControl('', [Validators.required, Validators.minLength(5), Validators.maxLength(100)]),
    // project can't be changed (backend doesn't allow it), so it is only shown
    project: new FormControl<number | null>({ value: null, disabled: true }),
    type: new FormControl('', [Validators.required]),
    priority: new FormControl('', [Validators.required]),
    description: new FormControl('', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]),
    assignee: new FormControl<number | null>(null, [Validators.required]),
    tags: new FormControl(''),
    sprint: new FormControl('', [Validators.required, Validators.pattern(/^[1-9][0-9]*$/)]),
    storyPoint: new FormControl<number | null>(null, [Validators.required, Validators.pattern(/^[1-9][0-9]*$/)]),
    status: new FormControl('', [Validators.required])
  });

  constructor(private route: ActivatedRoute,
              private router: Router,
              private issueService: IssueService,
              private userService: UserService) {}

  ngOnInit(): void {
    this.issueId = Number(this.route.snapshot.paramMap.get('id'));
    const owner = this.userService.getLoggedInUser();

    if (owner) {
      this.userService.getUserProjects(owner.userId).subscribe(p => this.projects.set(p));
    }
    this.userService.getAllUsers()
      .subscribe(users => this.assignees.set(users.filter(u => u.role === 'ASSIGNEE')));

    // load the issue and fill the form with its current values
    this.issueService.getIssueById(this.issueId).subscribe(issue => {
      this.originalIssue = issue;
      this.editForm.patchValue(issue);
    });
  }

  onEdit(): void {
    this.saving.set(true);
    this.errorMessage.set('');

    // disabled fields (project) are left out of .value automatically
    const data = this.editForm.value as IssueUpdateRequest;

    this.issueService.updateIssue(this.issueId, data).subscribe({
      next: () => {
        this.saving.set(false);
        this.router.navigate(['/issue', this.issueId]);
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        this.errorMessage.set(err.error?.message || 'Could not update issue');
      }
    });
  }

  // back to the values the issue had when the page opened
  onReset(): void {
    if (this.originalIssue) {
      this.editForm.reset(this.originalIssue);
    }
    this.errorMessage.set('');
  }
}