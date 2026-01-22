import { Document, Types } from "mongoose";
import { UserRole } from "./user.types";

/**
 * Invite document interface for MongoDB
 */
export interface IInvite extends Document {
  _id: Types.ObjectId;
  email: string;
  role: UserRole;
  token: string;
  expiresAt: Date;
  acceptedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;

  // Instance methods
  isExpired(): boolean;
  isAccepted(): boolean;
  isValid(): boolean;
}

/**
 * Invite response type
 */
export type InviteResponse = Omit<
  IInvite,
  "token" | "isExpired" | "isAccepted" | "isValid"
> & {
  id: string;
  isExpired: boolean;
  isAccepted: boolean;
  isValid: boolean;
};

/**
 * Invite create DTO
 */
export interface InviteCreateDTO {
  email: string;
  role: UserRole;
}

/**
 * Invite register DTO
 */
export interface InviteRegisterDTO {
  token: string;
  name: string;
  password: string;
}

/**
 * Invite filter query
 */
export interface InviteFilterQuery {
  page?: number;
  limit?: number;
  role?: UserRole;
  status?: "pending" | "accepted" | "expired";
  search?: string;
}

/**
 * Invite paginated response
 */
export interface InvitePaginatedResponse {
  invites: InviteResponse[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

/**
 * Email simulation response
 */
export interface EmailSimulationResponse {
  sent: boolean;
  to: string;
  subject: string;
  message: string;
  inviteLink?: string;
}
