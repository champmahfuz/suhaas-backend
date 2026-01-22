// import mongoose, { Schema, Document, Model } from "mongoose";
// import crypto from "crypto";
// import { IInvite } from "../types/invite.types";

// // Define the Invite document interface
// export interface IInviteDocument extends IInvite, Document {
//   isExpired(): boolean;
//   isAccepted(): boolean;
//   isValid(): boolean;
//   markAsAccepted(): Promise<void>;
// }

// // Define the Invite model interface with static methods
// export interface IInviteModel extends Model<IInviteDocument> {
//   generateToken(): string;
//   findValidInvite(token: string): Promise<IInviteDocument | null>;
//   cleanupExpiredInvites(): Promise<number>;
// }

// // Create the Invite schema
// const InviteSchema: Schema<IInviteDocument> = new Schema(
//   {
//     email: {
//       type: String,
//       required: [true, "Email is required"],
//       lowercase: true,
//       trim: true,
//       match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
//     },

//     role: {
//       type: String,
//       enum: {
//         values: ["ADMIN", "MANAGER", "STAFF"],
//         message: "Role must be ADMIN, MANAGER, or STAFF",
//       },
//       required: [true, "Role is required"],
//     },

//     token: {
//       type: String,
//       required: [true, "Token is required"],
//       unique: true,
//       default: function () {
//         return crypto.randomBytes(32).toString("hex");
//       },
//     },

//     expiresAt: {
//       type: Date,
//       required: [true, "Expiration date is required"],
//       default: function () {
//         const now = new Date();
//         now.setDate(now.getDate() + 7); // 7 days from now
//         return now;
//       },
//     },

//     acceptedAt: {
//       type: Date,
//       default: null,
//     },
//   },
//   {
//     timestamps: true,
//     toJSON: {
//       virtuals: true,
//       transform: (doc, ret) => {
//         delete ret.__v;
//         ret.id = ret._id;
//         delete ret._id;
//         return ret;
//       },
//     },
//     toObject: {
//       virtuals: true,
//       transform: (doc, ret) => {
//         delete ret.__v;
//         ret.id = ret._id;
//         delete ret._id;
//         return ret;
//       },
//     },
//   },
// );

// // ================ INSTANCE METHODS ================

// // Check if invite is expired
// InviteSchema.methods.isExpired = function (): boolean {
//   return new Date() > this.expiresAt;
// };

// // Check if invite is accepted
// InviteSchema.methods.isAccepted = function (): boolean {
//   return !!this.acceptedAt;
// };

// // Check if invite is valid (not expired and not accepted)
// InviteSchema.methods.isValid = function (): boolean {
//   return !this.isExpired() && !this.isAccepted();
// };

// // Mark invite as accepted
// InviteSchema.methods.markAsAccepted = async function (): Promise<void> {
//   this.acceptedAt = new Date();
//   await this.save();
// };

// // ================ STATIC METHODS ================

// // Generate a random token
// InviteSchema.statics.generateToken = function (): string {
//   return crypto.randomBytes(32).toString("hex");
// };

// // Find a valid (not expired, not accepted) invite by token
// InviteSchema.statics.findValidInvite = async function (
//   token: string,
// ): Promise<IInviteDocument | null> {
//   return this.findOne({
//     token,
//     acceptedAt: null,
//     expiresAt: { $gt: new Date() },
//   });
// };

// // Clean up expired invites (older than 30 days)
// InviteSchema.statics.cleanupExpiredInvites =
//   async function (): Promise<number> {
//     const thirtyDaysAgo = new Date();
//     thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

//     const result = await this.deleteMany({
//       expiresAt: { $lt: thirtyDaysAgo },
//     });

//     return result.deletedCount || 0;
//   };

// // ================ VIRTUALS ================

// // Virtual for status
// InviteSchema.virtual("status").get(function () {
//   if (this.isAccepted()) return "accepted";
//   if (this.isExpired()) return "expired";
//   return "pending";
// });

// // Virtual for days until expiration
// InviteSchema.virtual("daysUntilExpiration").get(function () {
//   const now = new Date();
//   const diffTime = this.expiresAt.getTime() - now.getTime();
//   return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
// });

// // ================ MIDDLEWARE ================

// // Ensure email is lowercase before saving
// InviteSchema.pre<IInviteDocument>("save", function (next) {
//   if (this.isModified("email")) {
//     this.email = this.email.toLowerCase();
//   }
//   next();
// });

// // ================ INDEXES ================

// // Token index (unique)
// InviteSchema.index({ token: 1 }, { unique: true });

// // Email index
// InviteSchema.index({ email: 1 });

// // Expiration index with TTL (Time To Live) - auto-delete after expiresAt
// InviteSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// // AcceptedAt index for filtering
// InviteSchema.index({ acceptedAt: 1 });

// // Compound index for common queries
// InviteSchema.index({ email: 1, acceptedAt: 1 });
// InviteSchema.index({ role: 1, expiresAt: 1 });

// // ================ QUERY HELPERS ================

// // Query helper to get only pending invites
// (InviteSchema.query as any).pendingOnly = function () {
//   return this.where({ acceptedAt: null }).where("expiresAt").gt(new Date());
// };

// // Query helper to get only accepted invites
// (InviteSchema.query as any).acceptedOnly = function () {
//   return this.where({ acceptedAt: { $ne: null } });
// };

// // Query helper to get only expired invites
// (InviteSchema.query as any).expiredOnly = function () {
//   return this.where({ acceptedAt: null }).where("expiresAt").lte(new Date());
// };

// // Query helper to get invites by email
// (InviteSchema.query as any).byEmail = function (email: string) {
//   return this.where({ email: email.toLowerCase() });
// };

// // ================ CREATE AND EXPORT MODEL ================

// export const Invite = mongoose.model<IInviteDocument, IInviteModel>(
//   "Invite",
//   InviteSchema,
// );

// export default Invite;
import mongoose, { Schema, Document, Model } from "mongoose";
import crypto from "crypto";
import { IInvite } from "../types/invite.types";

// Define a separate document interface for Mongoose that doesn't conflict
export interface IInviteDocument extends Document {
  email: string;
  role: "ADMIN" | "MANAGER" | "STAFF";
  token: string;
  expiresAt: Date;
  acceptedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;

  // Instance methods
  isExpired(): boolean;
  isAccepted(): boolean;
  isValid(): boolean;
  markAsAccepted(): Promise<void>;

  // Virtual properties
  status: string;
  daysUntilExpiration: number;
}

// Define the model interface with static methods
export interface IInviteModel extends Model<IInviteDocument> {
  generateToken(): string;
  findValidInvite(token: string): Promise<IInviteDocument | null>;
  cleanupExpiredInvites(): Promise<number>;
}

// Declare query helpers
declare module "mongoose" {
  interface Query<ResultType, DocType extends Document, THelpers = {}> {
    pendingOnly(): this;
    acceptedOnly(): this;
    expiredOnly(): this;
    byEmail(email: string): this;
  }
}

// Create the Invite schema
const InviteSchema: Schema<IInviteDocument> = new Schema(
  {
    email: {
      type: String,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
    },

    role: {
      type: String,
      enum: {
        values: ["ADMIN", "MANAGER", "STAFF"],
        message: "Role must be ADMIN, MANAGER, or STAFF",
      },
      required: [true, "Role is required"],
    },

    token: {
      type: String,
      required: [true, "Token is required"],
      unique: true,
      default: function () {
        return crypto.randomBytes(32).toString("hex");
      },
    },

    expiresAt: {
      type: Date,
      required: [true, "Expiration date is required"],
      default: function () {
        const now = new Date();
        now.setDate(now.getDate() + 7); // 7 days from now
        return now;
      },
    },

    acceptedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        delete ret.__v;
        ret.id = ret._id.toString();
        delete ret._id;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (doc, ret) => {
        delete ret.__v;
        ret.id = ret._id.toString();
        delete ret._id;
        return ret;
      },
    },
  },
);

// ================ INSTANCE METHODS ================

// Check if invite is expired
InviteSchema.methods.isExpired = function (): boolean {
  return new Date() > this.expiresAt;
};

// Check if invite is accepted
InviteSchema.methods.isAccepted = function (): boolean {
  return !!this.acceptedAt;
};

// Check if invite is valid (not expired and not accepted)
InviteSchema.methods.isValid = function (): boolean {
  return !this.isExpired() && !this.isAccepted();
};

// Mark invite as accepted
InviteSchema.methods.markAsAccepted = async function (): Promise<void> {
  this.acceptedAt = new Date();
  await this.save();
};

// ================ STATIC METHODS ================

// Generate a random token
InviteSchema.statics.generateToken = function (): string {
  return crypto.randomBytes(32).toString("hex");
};

// Find a valid (not expired, not accepted) invite by token
InviteSchema.statics.findValidInvite = async function (
  token: string,
): Promise<IInviteDocument | null> {
  return this.findOne({
    token,
    acceptedAt: null,
    expiresAt: { $gt: new Date() },
  });
};

// Clean up expired invites (older than 30 days)
InviteSchema.statics.cleanupExpiredInvites =
  async function (): Promise<number> {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const result = await this.deleteMany({
      expiresAt: { $lt: thirtyDaysAgo },
    });

    return result.deletedCount || 0;
  };

// ================ VIRTUALS ================

// Virtual for status
InviteSchema.virtual("status").get(function () {
  if (this.isAccepted()) return "accepted";
  if (this.isExpired()) return "expired";
  return "pending";
});

// Virtual for days until expiration
InviteSchema.virtual("daysUntilExpiration").get(function () {
  const now = new Date();
  const diffTime = this.expiresAt.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// ================ MIDDLEWARE ================

// Ensure email is lowercase before saving
InviteSchema.pre<IInviteDocument>("save", function (next) {
  if (this.isModified("email")) {
    this.email = this.email.toLowerCase();
  }
  next();
});

// ================ INDEXES ================

// Token index (unique)
InviteSchema.index({ token: 1 }, { unique: true });

// Email index
InviteSchema.index({ email: 1 });

// Expiration index with TTL (Time To Live) - auto-delete after expiresAt
InviteSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// AcceptedAt index for filtering
InviteSchema.index({ acceptedAt: 1 });

// Compound index for common queries
InviteSchema.index({ email: 1, acceptedAt: 1 });
InviteSchema.index({ role: 1, expiresAt: 1 });

// ================ QUERY HELPERS ================

// Query helper to get only pending invites
// (InviteSchema.query as any)
(InviteSchema.query as any).pendingOnly = function () {
  return this.where({ acceptedAt: null }).where("expiresAt").gt(new Date());
};

// Query helper to get only accepted invites
(InviteSchema.query as any).acceptedOnly = function () {
  return this.where({ acceptedAt: { $ne: null } });
};

// Query helper to get only expired invites
(InviteSchema.query as any).expiredOnly = function () {
  return this.where({ acceptedAt: null }).where("expiresAt").lte(new Date());
};

// Query helper to get invites by email
(InviteSchema.query as any).byEmail = function (email: string) {
  return this.where({ email: email.toLowerCase() });
};

// ================ CREATE AND EXPORT MODEL ================

export const Invite = mongoose.model<IInviteDocument, IInviteModel>(
  "Invite",
  InviteSchema,
);

export default Invite;
