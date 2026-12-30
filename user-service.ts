import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User, LoginRequest, SignupRequest, SignupResponse } from '../models/user';
import { Project } from '../models/project';
import { Issue } from '../models/issue';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  // user service apis through the gateway
  private baseUrl = 'http://localhost:8080/api/users';

  // HttpClient is injected by angular (like @Autowired)
  constructor(private http: HttpClient) {}

  signup(data: SignupRequest): Observable<SignupResponse> {
    return this.http.post<SignupResponse>(this.baseUrl, data);
  }

  login(data: LoginRequest): Observable<User> {
    return this.http.post<User>(this.baseUrl + '/login', data);
  }

  getAllUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.baseUrl);
  }

  getUserById(id: number): Observable<User> {
    return this.http.get<User>(this.baseUrl + '/' + id);
  }

  // projects owned by this user (user service calls project service)
  getUserProjects(id: number): Observable<Project[]> {
    return this.http.get<Project[]>(this.baseUrl + '/' + id + '/projects');
  }

  // issues assigned to this user (user service calls issue service)
  getUserIssues(id: number): Observable<Issue[]> {
    return this.http.get<Issue[]>(this.baseUrl + '/' + id + '/issues');
  }

  // ---- logged in user, kept in the browser's local storage ----

  saveLoggedInUser(user: User): void {
    localStorage.setItem('user', JSON.stringify(user));
  }

  getLoggedInUser(): User | null {
    const data = localStorage.getItem('user');
    return data ? JSON.parse(data) : null;
  }

  logout(): void {
    localStorage.removeItem('user');
  }
}