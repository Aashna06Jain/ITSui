import { Component, Input } from '@angular/core';
import { Issue } from '../../models/issue';
import { User } from '../../models/user';

@Component({
  selector: 'app-issue-card',
  standalone: false,
  templateUrl: './issue-card.html',
  styleUrl: './issue-card.css'
})
export class IssueCard {

  // the issue to show (given by the parent page)
  @Input() issue!: Issue;

  // assignee details, so we can show name and photo
  @Input() assignee?: User;

  // bootstrap colour for the priority badge
  priorityColor(): string {
    if (this.issue.priority === 'LOW') return 'success';
    if (this.issue.priority === 'MEDIUM') return 'warning';
    if (this.issue.priority === 'HIGH') return 'danger';
    return 'dark';   // CRITICAL
  }
}