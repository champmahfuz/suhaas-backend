import { Types } from "mongoose";

/**
 * User Role type
 */
export type UserRole = "ADMIN" | "MANAGER" | "STAFF";

/**
 * User Status type
 */
export type UserStatus = "ACTIVE" | "INACTIVE";

/**
 * User interface (without Document extension)
 */
export interface IUser {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  status: UserStatus;
  invitedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * User response type (without password)
 */
export type UserResponse = Omit<IUser, "password"> & {
  id: string;
  fullName?: string;
  initials?: string;
};

/**
 * User create/update DTO
 */
export interface UserCreateDTO {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface UserUpdateDTO {
  name?: string;
  role?: UserRole;
  status?: UserStatus;
}

/**
 * User filter query
 */
export interface UserFilterQuery {
  page?: number;
  limit?: number;
  role?: UserRole;
  status?: UserStatus;
  search?: string;
}

/**
 * User paginated response
 */
export interface UserPaginatedResponse {
  users: UserResponse[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

/**
 * User login request
 */
export interface LoginRequest {
  email: string;
  password: string;
}

/**
 * User login response
 */
export interface LoginResponse {
  token: string;
  user: UserResponse;
}
