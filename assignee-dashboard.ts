import { Component, OnInit, signal } from '@angular/core';
import { User } from '../../models/user';
import { Issue, Status } from '../../models/issue';
import { UserService } from '../../services/user-service';

@Component({
  selector: 'app-assignee-dashboard',
  standalone: false,
  templateUrl: './assignee-dashboard.html',
  styleUrl: './assignee-dashboard.css'
})
export class AssigneeDashboard implements OnInit {

  user: User | null = null;            // logged in assignee
  issues = signal<Issue[]>([]);        // issues assigned to this user
  searchText = signal('');             // from the header search bar

  // the 4 columns on the board
  columns: { status: Status; title: string; color: string }[] = [
    { status: 'TO_DO', title: 'TO DO', color: 'danger' },
    { status: 'DEVELOPMENT', title: 'DEVELOPMENT', color: 'warning' },
    { status: 'TESTING', title: 'TESTING', color: 'info' },
    { status: 'COMPLETED', title: 'COMPLETED', color: 'success' }
  ];

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.user = this.userService.getLoggedInUser();
    if (!this.user) return;

    // issues assigned to this user (user service -> issue service using feign)
    this.userService.getUserIssues(this.user.userId)
      .subscribe(issues => this.issues.set(issues));
  }

  onSearch(text: string): void {
    this.searchText.set(text);
  }

  // issues for one column, after applying the search
  getIssues(status: Status): Issue[] {
    return this.issues().filter(issue => {
      if (issue.status !== status) return false;
      if (this.searchText() !== '') return this.matchesSearch(issue);
      return true;
    });
  }

  // regex search on summary and description
  matchesSearch(issue: Issue): boolean {
    const text = issue.summary + ' ' + (issue.description || '');
    try {
      return new RegExp(this.searchText(), 'i').test(text);
    } catch {
      return text.toLowerCase().includes(this.searchText().toLowerCase());
    }
  }
}