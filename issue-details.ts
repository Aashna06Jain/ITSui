import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Issue, Status } from '../../models/issue';
import { User } from '../../models/user';
import { IssueService } from '../../services/issue-service';
import { UserService } from '../../services/user-service';

@Component({
  selector: 'app-issue-details',
  standalone: false,
  templateUrl: './issue-details.html',
  styleUrl: './issue-details.css'
})
export class IssueDetails implements OnInit {

  user: User | null = null;               // logged in user
  issue = signal<Issue | null>(null);     // the issue being shown
  assignee = signal<User | null>(null);   // assignee details (name)
  selectedStatus = '';                    // status dropdown (assignee only)
  message = signal('');
  errorMessage = signal('');

  constructor(private route: ActivatedRoute,
              private issueService: IssueService,
              private userService: UserService) {}

  ngOnInit(): void {
    this.user = this.userService.getLoggedInUser();

    // read the id from the url, e.g. /issue/5
    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.issueService.getIssueById(id).subscribe(issue => {
      this.issue.set(issue);
      this.selectedStatus = issue.status;
      if (issue.assignee) {
        this.userService.getUserById(issue.assignee).subscribe(u => this.assignee.set(u));
      }
    });
  }

  isOwner(): boolean {
    return this.user?.role === 'PROJECT_OWNER';
  }

  // "login,ui" -> ["login", "ui"] to show each tag as a badge
  tagList(): string[] {
    const tags = this.issue()?.tags;
    return tags ? tags.split(',').map(t => t.trim()) : [];
  }

  // assignee saves the new status (sends only the status - partial update)
  saveStatus(): void {
    const current = this.issue();
    if (!current) return;

    this.message.set('');
    this.errorMessage.set('');

    this.issueService.updateIssue(current.id, { status: this.selectedStatus as Status }).subscribe({
      next: (updated) => {
        this.issue.set(updated);
        this.message.set('Status updated successfully');
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(err.error?.message || 'Could not update status');
      }
    });
  }
}