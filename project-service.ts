import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Project, ProjectRequest } from '../models/project';
import { Issue } from '../models/issue';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {

  private baseUrl = 'http://localhost:8080/api/projects';

  constructor(private http: HttpClient) {}

  getAllProjects(): Observable<Project[]> {
    return this.http.get<Project[]>(this.baseUrl);
  }

  getProjectById(id: number): Observable<Project> {
    return this.http.get<Project>(this.baseUrl + '/' + id);
  }

  createProject(data: ProjectRequest): Observable<Project> {
    return this.http.post<Project>(this.baseUrl, data);
  }

  updateProject(id: number, data: ProjectRequest): Observable<Project> {
    return this.http.put<Project>(this.baseUrl + '/' + id, data);
  }

  getProjectsByOwner(ownerId: number): Observable<Project[]> {
    return this.http.get<Project[]>(this.baseUrl + '/owner/' + ownerId);
  }

  // issues of a project (project service calls issue service)
  getProjectIssues(id: number): Observable<Issue[]> {
    return this.http.get<Issue[]>(this.baseUrl + '/' + id + '/issues');
  }
}