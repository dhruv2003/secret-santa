/* ========================================
   🎄 SHARED TYPES
   Types used across frontend and backend
   ======================================== */

// Wish structure
export interface Wish {
  text: string;
  link?: string;
}

// API Request types
export interface SubmitRequest {
  name: string;
  email: string;
  wishes: Wish[];
}

// API Response types
export interface ApiSuccessResponse {
  success: true;
  message: string;
  participant?: {
    id: string;
    name: string;
  };
}

export interface ApiErrorResponse {
  success: false;
  error: string;
  code: string;
}

export type ApiResponse = ApiSuccessResponse | ApiErrorResponse;

// Config status response
export interface ConfigStatus {
  status: string;
  submissions_open: boolean;
  deadline: string;
  is_locked: boolean;
}

// Assignment status response
export interface AssignmentStatus {
  status: string;
  config: {
    deadline: string;
    is_locked: boolean;
    deadline_passed: boolean;
  };
  counts: {
    participants: number;
    assignments: number;
  };
  ready_to_assign: boolean;
}
