import { ApiError } from "../errors/ApiError.ts";
import type { User } from "../types/user.ts";
import { setToken } from "../utils/token.ts";
import api from "./api.ts";

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: Data;
}

export interface Data {
  user: User;
  token: string;
}

/**
 * Prototype mode: login memakai akun dummy tanpa memanggil API.
 * Set ke false untuk kembali memakai backend.
 */
const USE_MOCK_AUTH = true;
const MOCK_USERNAME = "admin";
const MOCK_PASSWORD = "admin123";

const mockUser: User = {
  id: 1,
  username: MOCK_USERNAME,
  name: "Administrator",
  roleId: 1,
  createAt: new Date(),
  updatedAt: new Date(),
};

export const login = async (payload: LoginRequest): Promise<LoginResponse> => {
  if (USE_MOCK_AUTH) {
    await new Promise((resolve) => setTimeout(resolve, 400));

    if (
      payload.username.trim() !== MOCK_USERNAME ||
      payload.password !== MOCK_PASSWORD
    ) {
      throw new ApiError("Invalid username or password.", 401);
    }

    const token = `mock-token-${Date.now()}`;

    setToken(token);

    return {
      success: true,
      message: "Login successful",
      data: { user: mockUser, token },
    };
  }

  const response = await api.post<LoginResponse>("/auth/login", payload);

  const token = response.data.data.token;

  setToken(token);

  return response.data;
};

export const authService = {
  login,
};
