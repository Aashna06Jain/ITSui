// project data from backend
export interface Project {
  id: number;
  projectName: string;
  projectOwner: number;   // owner's user id
  startDate: string;
  endDate: string;
}

// sent to create / update project api
export interface ProjectRequest {
  projectName: string;
  projectOwner: number;
  startDate: string;
  endDate: string;
}