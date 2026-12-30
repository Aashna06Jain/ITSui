// same values as Role enum in backend
export type Role = 'PROJECT_OWNER' | 'ASSIGNEE';

// user data from backend (LoginResponse)
export interface User {
  userId: number;
  name: string;
  email: string;
  profile: string;   // image url
  role: Role;
}

// sent to login api
export interface LoginRequest {
  email: string;
  password: string;
}

// sent to sign up api
export interface SignupRequest {
  name: string;
  email: string;
  password: string;
  profile: string;
  role: Role;
}

// what sign up api returns
export interface SignupResponse {
  message: string;
  loginUrl: string;
  user: User;
}