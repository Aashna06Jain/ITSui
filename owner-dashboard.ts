import { Component, OnInit, signal } from '@angular/core';
import { User } from '../../models/user';
import { Project } from '../../models/project';
import { Issue, Status } from '../../models/issue';
import { UserService } from '../../services/user-service';
import { ProjectService } from '../../services/project-service';

@Component({
  selector: 'app-owner-dashboard',
  standalone: false,
  templateUrl: './owner-dashboard.html',
  styleUrl: './owner-dashboard.css'
})
export class OwnerDashboard implements OnInit {

  owner: User | null = null;            // logged in project owner
  projects = signal<Project[]>([]);     // owner's projects (dropdown)
  issues = signal<Issue[]>([]);         // issues of the selected project
  users = signal<User[]>([]);           // all users (for names and photos)
  loaded = signal(false);               // true once projects have loaded

  selectedProjectId = 0;
  selectedAssignee = 0;                 // 0 = all
  selectedPriority = '';                // '' = all
  searchText = signal('');              // from the header search bar

  // the 4 columns on the board
  columns: { status: Status; title: string; color: string }[] = [
    { status: 'TO_DO', title: 'TO DO', color: 'danger' },
    { status: 'DEVELOPMENT', title: 'DEVELOPMENT', color: 'warning' },
    { status: 'TESTING', title: 'TESTING', color: 'info' },
    { status: 'COMPLETED', title: 'COMPLETED', color: 'success' }
  ];

  constructor(private userService: UserService, private projectService: ProjectService) {}

  ngOnInit(): void {
    this.owner = this.userService.getLoggedInUser();
    if (!this.owner) return;

    this.userService.getAllUsers().subscribe(users => this.users.set(users));

    // projects owned by this user (user service -> project service)
    this.userService.getUserProjects(this.owner.userId).subscribe(projects => {
      this.projects.set(projects);
      this.loaded.set(true);

      // first project is selected by default
      if (projects.length > 0) {
        this.selectedProjectId = projects[0].id;
        this.loadIssues();
      }
    });
  }

  // issues of the selected project (project service -> issue service)
  loadIssues(): void {
    this.projectService.getProjectIssues(this.selectedProjectId)
      .subscribe(issues => this.issues.set(issues));
  }

  // called when a different project is picked in the dropdown
  onProjectChange(id: number): void {
    this.selectedProjectId = id;
    this.loadIssues();
  }

  selectedProject(): Project | undefined {
    return this.projects().find(p => p.id === this.selectedProjectId);
  }

  // users with assignee role, for the filter dropdown
  assignees(): User[] {
    return this.users().filter(u => u.role === 'ASSIGNEE');
  }

  // find a user by id (for the card's name and photo)
  getUser(id: number): User | undefined {
    return this.users().find(u => u.userId === id);
  }

  onSearch(text: string): void {
    this.searchText.set(text);
  }

  // issues for one column, after applying the filters and the search
  getIssues(status: Status): Issue[] {
    return this.issues().filter(issue => {
      if (issue.status !== status) return false;
      if (this.selectedAssignee !== 0 && issue.assignee !== this.selectedAssignee) return false;
      if (this.selectedPriority !== '' && issue.priority !== this.selectedPriority) return false;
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
      // if the typed text is not a valid regex (like "("), do a normal search
      return text.toLowerCase().includes(this.searchText().toLowerCase());
    }
  }
}