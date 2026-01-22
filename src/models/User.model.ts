import mongoose, { Schema, Document, Model } from "mongoose";
import bcrypt from "bcryptjs";
import { IUser, UserRole, UserStatus } from "../types/user.types";

// Define the User document interface (extends Document)
export interface IUserDocument extends Document {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  status: UserStatus;
  invitedAt: Date;
  createdAt: Date;
  updatedAt: Date;

  // Instance methods
  comparePassword(candidatePassword: string): Promise<boolean>;

  // Virtual properties
  fullName: string;
  initials: string;
}

// Define the User model interface with static methods
export interface IUserModel extends Model<IUserDocument> {
  findByEmail(email: string): Promise<IUserDocument | null>;
  isEmailTaken(email: string, excludeUserId?: string): Promise<boolean>;
}

// Declare query helpers
declare module "mongoose" {
  interface Query<ResultType, DocType extends Document, THelpers = {}> {
    excludePassword(): this;
    activeOnly(): this;
    byRole(role: UserRole): this;
  }
}

// Create the User schema
const UserSchema: Schema<IUserDocument> = new Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [100, "Name cannot exceed 100 characters"],
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false,
    },

    role: {
      type: String,
      enum: {
        values: ["ADMIN", "MANAGER", "STAFF"],
        message: "Role must be ADMIN, MANAGER, or STAFF",
      },
      default: "STAFF",
      required: true,
    },

    status: {
      type: String,
      enum: {
        values: ["ACTIVE", "INACTIVE"],
        message: "Status must be ACTIVE or INACTIVE",
      },
      default: "ACTIVE",
      required: true,
    },

    invitedAt: {
      type: Date,
      required: [true, "Invitation date is required"],
      default: Date.now,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        delete ret.password;
        delete ret.__v;
        ret.id = ret._id.toString();
        delete ret._id;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (doc, ret) => {
        delete ret.password;
        delete ret.__v;
        ret.id = ret._id.toString();
        delete ret._id;
        return ret;
      },
    },
  },
);

// ================ MIDDLEWARE ================

// Hash password before saving
UserSchema.pre<IUserDocument>("save", async function (next) {
  if (!this.isModified("password")) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error: any) {
    next(error);
  }
});

// Update updatedAt timestamp on save
UserSchema.pre<IUserDocument>("save", function (next) {
  this.updatedAt = new Date();
  next();
});

// ================ INSTANCE METHODS ================

// Compare password method
UserSchema.methods.comparePassword = async function (
  candidatePassword: string,
): Promise<boolean> {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    return false;
  }
};

// ================ STATIC METHODS ================

// Find user by email
UserSchema.statics.findByEmail = async function (
  email: string,
): Promise<IUserDocument | null> {
  return this.findOne({ email }).select("+password");
};

// Check if email is already taken
UserSchema.statics.isEmailTaken = async function (
  email: string,
  excludeUserId?: string,
): Promise<boolean> {
  const query: any = { email };

  if (excludeUserId) {
    query._id = { $ne: excludeUserId };
  }

  const user = await this.findOne(query);
  return !!user;
};

// ================ VIRTUALS ================

// Virtual for formatted user name
UserSchema.virtual("fullName").get(function () {
  return this.name;
});

// Virtual for user initials
UserSchema.virtual("initials").get(function () {
  return this.name
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase();
});

// ================ INDEXES ================

UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ role: 1 });
UserSchema.index({ status: 1 });
UserSchema.index({ role: 1, status: 1 });
UserSchema.index({ name: "text", email: "text" });

// ================ QUERY HELPERS ================

// Query helper to exclude password by default
(UserSchema.query as any).excludePassword = function () {
  return this.select("-password");
};

// Query helper to get only active users
(UserSchema.query as any).activeOnly = function () {
  return this.where({ status: "ACTIVE" });
};

// Query helper to get users by role
(UserSchema.query as any).byRole = function (role: UserRole) {
  return this.where({ role });
};

// ================ CREATE AND EXPORT MODEL ================

export const User = mongoose.model<IUserDocument, IUserModel>(
  "User",
  UserSchema,
);

export default User;
