// same values as the enums in issue service
export type Status = 'TO_DO' | 'DEVELOPMENT' | 'TESTING' | 'COMPLETED';
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type IssueType = 'BUG' | 'TASK' | 'STORY' | 'EPIC';

// issue data from backend
export interface Issue {
  id: number;
  summary: string;
  description: string;
  project: number;      // project id
  assignee: number;     // assignee's user id
  createdBy: number;    // owner's user id
  priority: Priority;
  status: Status;
  type: IssueType;
  sprint: string;
  storyPoint: number;
  tags: string;
  createdOn: string;
  lastUpdated: string;
}

// sent to create issue api
export interface IssueRequest {
  summary: string;
  description: string;
  project: number;
  assignee: number;
  createdBy: number;
  priority: Priority;
  status: Status;
  type: IssueType;
  sprint: string;
  storyPoint: number;
  tags: string;
}

// sent to update issue api - ? means the field is optional
export interface IssueUpdateRequest {
  summary?: string;
  description?: string;
  priority?: Priority;
  status?: Status;
  assignee?: number;
  type?: IssueType;
  sprint?: string;
  storyPoint?: number;
  tags?: string;
}