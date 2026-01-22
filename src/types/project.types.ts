import { Document, Types } from "mongoose";
import { IUser } from "./user.types";

/**
 * Project Status type
 */
export type ProjectStatus = "ACTIVE" | "ARCHIVED" | "DELETED";

/**
 * Project document interface for MongoDB
 */
export interface IProject extends Document {
  _id: Types.ObjectId;
  name: string;
  description: string;
  status: ProjectStatus;
  isDeleted: boolean;
  deletedAt: Date | null;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;

  // Virtual populate
  creator?: IUser;
}

/**
 * Project response type (with populated creator)
 */
export type ProjectResponse = Omit<IProject, "createdBy" | "creator"> & {
  id: string;
  createdBy: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
};

/**
 * Project create DTO
 */
export interface ProjectCreateDTO {
  name: string;
  description?: string;
}

/**
 * Project update DTO
 */
export interface ProjectUpdateDTO {
  name?: string;
  description?: string;
  status?: "ACTIVE" | "ARCHIVED"; // Cannot update to DELETED via update
}

/**
 * Project filter query
 */
export interface ProjectFilterQuery {
  page?: number;
  limit?: number;
  status?: ProjectStatus;
  search?: string;
  createdBy?: string;
}

/**
 * Project paginated response
 */
export interface ProjectPaginatedResponse {
  projects: ProjectResponse[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

/**
 * Soft delete response
 */
export interface SoftDeleteResponse {
  success: boolean;
  message: string;
  deletedAt: Date;
}

/**
 * Project statistics
 */
export interface ProjectStats {
  total: number;
  active: number;
  archived: number;
  deleted: number;
  byStatus: Record<ProjectStatus, number>;
}
