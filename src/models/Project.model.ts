import mongoose, { Schema, Document, Model, Types } from "mongoose";
import { IProject, ProjectStatus } from "../types/project.types";

// Define the Project document interface
export interface IProjectDocument extends IProject, Document {
  softDelete(): Promise<void>;
  restore(): Promise<void>;
}

// Define the Project model interface with static methods
export interface IProjectModel extends Model<IProjectDocument> {
  getProjectsByUser(userId: string): Promise<IProjectDocument[]>;
  countActiveProjects(): Promise<number>;
  findAllActive(): mongoose.Query<IProjectDocument[], IProjectDocument>;
}

// Create the Project schema
const ProjectSchema: Schema<IProjectDocument> = new Schema(
  {
    name: {
      type: String,
      required: [true, "Project name is required"],
      trim: true,
      minlength: [3, "Project name must be at least 3 characters"],
      maxlength: [200, "Project name cannot exceed 200 characters"],
    },

    description: {
      type: String,
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"],
      default: "",
    },

    status: {
      type: String,
      enum: {
        values: ["ACTIVE", "ARCHIVED", "DELETED"],
        message: "Status must be ACTIVE, ARCHIVED, or DELETED",
      },
      default: "ACTIVE",
      required: true,
    },

    isDeleted: {
      type: Boolean,
      default: false,
      select: false, // Hide by default in queries
    },

    deletedAt: {
      type: Date,
      default: null,
      select: false, // Hide by default in queries
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Creator is required"],
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        delete ret.__v;
        delete ret.isDeleted;
        delete ret.deletedAt;
        ret.id = ret._id;
        delete ret._id;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (doc, ret) => {
        delete ret.__v;
        delete ret.isDeleted;
        delete ret.deletedAt;
        ret.id = ret._id;
        delete ret._id;
        return ret;
      },
    },
  }
);

// ================ MIDDLEWARE ================

// Query middleware to exclude soft-deleted projects by default
ProjectSchema.pre(/^find/, function (this: mongoose.Query<any, any>, next) {
  // Only apply if isDeleted filter is not explicitly set
  if (this.getFilter().isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
  next();
});

// Update updatedAt timestamp on save
ProjectSchema.pre<IProjectDocument>("save", function (next) {
  this.updatedAt = new Date();
  next();
});

// ================ INSTANCE METHODS ================

// Soft delete project
ProjectSchema.methods.softDelete = async function (): Promise<void> {
  this.isDeleted = true;
  this.deletedAt = new Date();
  this.status = "DELETED";
  await this.save();
};

// Restore soft-deleted project
ProjectSchema.methods.restore = async function (): Promise<void> {
  this.isDeleted = false;
  this.deletedAt = null;
  this.status = "ACTIVE";
  await this.save();
};

// ================ STATIC METHODS ================

// Get all projects by a specific user
ProjectSchema.statics.getProjectsByUser = async function (
  userId: string
): Promise<IProjectDocument[]> {
  return this.find({ createdBy: userId, isDeleted: false })
    .populate("createdBy", "name email role")
    .sort({ createdAt: -1 });
};

// Count active projects
ProjectSchema.statics.countActiveProjects = async function (): Promise<number> {
  return this.countDocuments({ isDeleted: false, status: "ACTIVE" });
};

// Find all active projects (including archived but not deleted)
ProjectSchema.statics.findAllActive = function () {
  return this.find({ isDeleted: false })
    .populate("createdBy", "name email role")
    .sort({ createdAt: -1 });
};

// ================ VIRTUALS ================

// Virtual for creator info (populated)
ProjectSchema.virtual("creator", {
  ref: "User",
  localField: "createdBy",
  foreignField: "_id",
  justOne: true,
  options: { select: "name email role" },
});

// Virtual for formatted created date
ProjectSchema.virtual("createdDate").get(function () {
  return this.createdAt.toISOString().split("T")[0];
});

// Virtual for days since creation
ProjectSchema.virtual("ageInDays").get(function () {
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - this.createdAt.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// ================ INDEXES ================

// CreatedBy index for user-based queries
ProjectSchema.index({ createdBy: 1 });

// Status index
ProjectSchema.index({ status: 1 });

// Compound index for common queries
ProjectSchema.index({ createdBy: 1, status: 1 });
ProjectSchema.index({ status: 1, createdAt: -1 });

// Text index for search
ProjectSchema.index({ name: "text", description: "text" });

// DeletedAt index for cleanup queries
ProjectSchema.index({ deletedAt: 1 });

// ================ QUERY HELPERS ================

// Query helper to include deleted projects
ProjectSchema.query.includeDeleted = function () {
  return this.where({ isDeleted: { $in: [true, false] } });
};

// Query helper to get only deleted projects
ProjectSchema.query.deletedOnly = function () {
  return this.where({ isDeleted: true });
};

// Query helper to get projects by status
ProjectSchema.query.byStatus = function (status: ProjectStatus) {
  return this.where({ status });
};

// Query helper to get projects created by specific user
ProjectSchema.query.byCreator = function (userId: string | Types.ObjectId) {
  return this.where({ createdBy: userId });
};

// Query helper to populate creator
ProjectSchema.query.withCreator = function () {
  return this.populate("createdBy", "name email role");
};

// ================ CREATE AND EXPORT MODEL ================

export const Project = mongoose.model<IProjectDocument, IProjectModel>(
  "Project",
  ProjectSchema
);

export default Project;
