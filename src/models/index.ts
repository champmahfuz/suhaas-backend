import Invite from "./Invite.model";
import Project from "./Project.model";
import User from "./User.model";

export { User, IUserDocument, IUserModel } from "./User.model";
export { Invite, IInviteDocument, IInviteModel } from "./Invite.model";
export { Project, IProjectDocument, IProjectModel } from "./Project.model";

// Default exports
export { default as UserModel } from "./User.model";
export { default as InviteModel } from "./Invite.model";
export { default as ProjectModel } from "./Project.model";

// Aggregate exports
const Models = {
  User,
  Invite,
  Project,
};

export default Models;
