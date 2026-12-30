import { Component, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { User } from '../../models/user';
import { UserService } from '../../services/user-service';
import { IssueService } from '../../services/issue-service';

@Component({
  selector: 'app-sidebar',
  standalone: false,
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})
export class Sidebar implements OnInit {

  user: User | null = null;     // logged in user
  projectCount = signal(0);     // projects created (owner)
  issueCount = signal(0);       // issues created (owner) or assigned (assignee)

  constructor(private userService: UserService,
              private issueService: IssueService,
              private router: Router) {}

  // runs once when the sidebar is shown
  ngOnInit(): void {
    this.user = this.userService.getLoggedInUser();
    if (!this.user) {
      this.router.navigate(['/login']);
      return;
    }

    if (this.user.role === 'PROJECT_OWNER') {
      this.userService.getUserProjects(this.user.userId)
        .subscribe(projects => this.projectCount.set(projects.length));
      this.issueService.getIssuesByOwner(this.user.userId)
        .subscribe(issues => this.issueCount.set(issues.length));
    } else {
      this.userService.getUserIssues(this.user.userId)
        .subscribe(issues => this.issueCount.set(issues.length));
    }
  }

  logout(): void {
    this.userService.logout();
    this.router.navigate(['/login']);
  }
}