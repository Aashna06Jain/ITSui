import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Issue, IssueRequest, IssueUpdateRequest } from '../models/issue';

@Injectable({
  providedIn: 'root'
})
export class IssueService {

  private baseUrl = 'http://localhost:8080/api/issues';

  constructor(private http: HttpClient) {}

  getIssueById(id: number): Observable<Issue> {
    return this.http.get<Issue>(this.baseUrl + '/' + id);
  }

  createIssue(data: IssueRequest): Observable<Issue> {
    return this.http.post<Issue>(this.baseUrl, data);
  }

  // partial update - only the fields sent are changed
  updateIssue(id: number, data: IssueUpdateRequest): Observable<Issue> {
    return this.http.put<Issue>(this.baseUrl + '/' + id, data);
  }

  // issues created by a project owner (for the sidebar count)
  getIssuesByOwner(ownerId: number): Observable<Issue[]> {
    return this.http.get<Issue[]>(this.baseUrl + '/owner/' + ownerId);
  }
}