// frontend/src/lib/api.ts

export const API_BASE_URL = import.meta.env.DEV ? "http://localhost:8000" : "https://a7med1011-shifa-backend.hf.space";
export const WS_BASE_URL = import.meta.env.DEV ? "ws://localhost:8000" : "wss://a7med1011-shifa-backend.hf.space";

export interface TokenResponse {
  access_token: string;
  token_type: string;
  username: string;
  email: string;
  has_profile: boolean;
}

export interface Exercise {
  id: number;
  name: string;
  description?: string;
  target_body_part?: string;
  video_url?: string;
  landmark_config?: string;
  min_angle?: number;
  max_angle?: number;
  target_reps: number;
}

export interface TutorialResponse {
  exercise_name: string;
  video_url?: string;
  instructions: string[];
  safety_notes?: string;
  target_angle?: string;
}

export interface SessionSummary {
  id: number;
  start_time: string;
  end_time?: string;
  duration_seconds?: number;
  total_reps: number;
  accuracy_score?: number;
  status: string;
  exercise_names: string[];
}

export interface DashboardStats {
  total_sessions: number;
  total_reps: number;
  avg_accuracy: number;
  streak_days: number;
  recent_sessions: SessionSummary[];
}

export interface SessionStartResponse {
  session_id: number;
  exercise_key: string;
  exercise_name: string;
  target_reps: number;
}

// Helper to get auth token
export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("shifa_token");
}

// Fetch wrapper with auth header insertion & automatic 401 handling
async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers = new Headers(options.headers || {});
  
  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401 && !endpoint.includes("/api/auth/login")) {
    // Session expired or invalid token
    if (typeof window !== "undefined") {
      localStorage.removeItem("shifa_token");
      localStorage.removeItem("shifa_username");
      localStorage.removeItem("shifa_email");
      window.location.href = "/login";
    }
    throw new Error("Unauthorized");
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `Request failed with status ${response.status}`);
  }

  return response.json() as Promise<T>;
}

// API Functions
export const api = {
  async register(username: string, email: string, name: string, password: string): Promise<{message: string, email: string}> {
    return apiFetch<{message: string, email: string}>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ username, email, full_name: name, password }),
    });
  },

  async login(username: string, password: string): Promise<TokenResponse> {
    return apiFetch<TokenResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
  },

  async verifyEmail(email: string, otp: string): Promise<{message: string}> {
    return apiFetch<{message: string}>("/api/auth/verify-email", {
      method: "POST",
      body: JSON.stringify({ email, otp }),
    });
  },

  async resendOTP(email: string): Promise<{message: string}> {
    return apiFetch<{message: string}>("/api/auth/resend-otp", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },

  async forgotPassword(email: string): Promise<{message: string}> {
    return apiFetch<{message: string}>("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },

  async verifyResetCode(email: string, code: string): Promise<{reset_token: string}> {
    return apiFetch<{reset_token: string}>("/api/auth/verify-reset-code", {
      method: "POST",
      body: JSON.stringify({ email, code }),
    });
  },

  async resetPassword(reset_token: string, new_password: string): Promise<{message: string}> {
    return apiFetch<{message: string}>("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ reset_token, new_password }),
    });
  },

  async getDashboard(): Promise<DashboardStats> {
    return apiFetch<DashboardStats>("/api/patients/dashboard");
  },

  async getExercises(): Promise<Exercise[]> {
    return apiFetch<Exercise[]>("/api/exercises/");
  },

  async getExerciseTutorial(exerciseId: number): Promise<TutorialResponse> {
    return apiFetch<TutorialResponse>(`/api/exercises/${exerciseId}/tutorial`);
  },

  async startSession(exerciseId: number): Promise<SessionStartResponse> {
    return apiFetch<SessionStartResponse>("/api/sessions/start", {
      method: "POST",
      body: JSON.stringify({ exercise_id: exerciseId }),
    });
  },

  async completeSession(
    sessionId: number,
    totalReps: number,
    accuracyScore: number,
    maxAngleAchieved?: number,
    durationSeconds?: number
  ): Promise<unknown> {
    return apiFetch(`/api/sessions/${sessionId}/complete`, {
      method: "PATCH",
      body: JSON.stringify({
        total_reps: totalReps,
        accuracy_score: accuracyScore,
        max_angle_achieved: maxAngleAchieved,
        duration_seconds: durationSeconds,
      }),
    });
  },

  logout(): void {
    if (typeof window !== "undefined") {
      localStorage.removeItem("shifa_token");
      localStorage.removeItem("shifa_username");
      localStorage.removeItem("shifa_email");
      window.location.href = "/login";
    }
  }
};
