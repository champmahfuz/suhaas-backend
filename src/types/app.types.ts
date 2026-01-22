import { Types } from "mongoose";
import { UserRole, UserStatus, IUser } from "./user.types";
import { ProjectStatus, IProject } from "./project.types";
import { IInvite } from "./invite.types";

// ========== JWT PAYLOAD ==========
export interface JwtPayload {
  userId: string;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

// ========== BASE DOCUMENT ==========
export interface BaseDocument {
  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

// ========== API RESPONSE TYPES ==========
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    pages?: number;
    [key: string]: any;
  };
  errors?: Array<{ field: string; message: string }>;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface ErrorResponse {
  success: false;
  message: string;
  errors?: Array<{ field: string; message: string }>;
  stack?: string;
}

// ========== VALIDATION ==========
export interface ValidationError {
  field: string;
  message: string;
  value?: any;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

// ========== EMAIL ==========
export interface EmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  from?: string;
  cc?: string | string[];
  bcc?: string | string[];
}

export interface InviteEmailData {
  email: string;
  token: string;
  role: UserRole;
  inviterName?: string;
  expiryDays: number;
}

export interface WelcomeEmailData {
  email: string;
  name: string;
  role: UserRole;
}

// ========== SERVICE LAYER DTOs ==========
export namespace ServiceDTO {
  export interface CreateUser {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    invitedBy: string;
  }

  export interface UpdateUser {
    name?: string;
    role?: UserRole;
    status?: UserStatus;
  }

  export interface CreateInvite {
    email: string;
    role: UserRole;
    createdBy: string;
  }

  export interface CreateProject {
    name: string;
    description?: string;
    createdBy: string;
  }

  export interface UpdateProject {
    name?: string;
    description?: string;
    status?: ProjectStatus;
  }

  export interface Login {
    email: string;
    password: string;
  }

  export interface RegisterViaInvite {
    token: string;
    name: string;
    password: string;
  }
}

// ========== EXPORT ALL TYPES FOR EASY IMPORT ==========
export type { UserRole, UserStatus, IUser, ProjectStatus, IProject, IInvite };
