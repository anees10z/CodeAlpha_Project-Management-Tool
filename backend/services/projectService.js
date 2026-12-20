
import mongoose from "mongoose";
import Project from "../models/Project.js";
import ProjectMember from "../models/ProjectMember.js";
import User from "../models/User.js";

const isValidId = (id) => mongoose.isValidObjectId(id);

const getMembership = async (projectId, userId) => {
  return ProjectMember.findOne({
    project: projectId,
    user: userId,
  });
};

const requireMembership = async (projectId, userId) => {
  if (!isValidId(projectId)) {
    throw new Error("Invalid project ID");
  }

  const membership = await getMembership(projectId, userId);

  if (!membership) {
    throw new Error("You do not have access to this project");
  }

  return membership;
};

const requireManager = async (projectId, userId) => {
  const membership = await requireMembership(projectId, userId);

  if (!["owner", "admin"].includes(membership.role)) {
    throw new Error("You do not have permission to perform this action");
  }

  return membership;
};

const createProject = async (userId, data) => {
  const name = data.name?.trim();

  if (!name || name.length < 2 || name.length > 100) {
    throw new Error("Project name must be between 2 and 100 characters");
  }

  const description = data.description?.trim() || "";

  if (description.length > 1000) {
    throw new Error("Description cannot exceed 1000 characters");
  }

  const project = await Project.create({
    name,
    description,
    owner: userId,
  });

  try {
    await ProjectMember.create({
      project: project._id,
      user: userId,
      role: "owner",
    });
  } catch (error) {
    await Project.findByIdAndDelete(project._id);
    throw error;
  }

  return project;
};

const getMyProjects = async (userId) => {
  const memberships = await ProjectMember.find({
    user: userId,
  })
    .populate({
      path: "project",
      populate: {
        path: "owner",
        select: "name email avatar",
      },
    })
    .sort({ createdAt: -1 });

  return memberships
    .filter((membership) => membership.project)
    .map((membership) => ({
      ...membership.project.toObject(),
      myRole: membership.role,
    }));
};

const getProjectById = async (projectId, userId) => {
  await requireMembership(projectId, userId);

  const project = await Project.findById(projectId).populate(
    "owner",
    "name email avatar"
  );

  if (!project) {
    throw new Error("Project not found");
  }

  return project;
};

const updateProject = async (projectId, userId, data) => {
  await requireManager(projectId, userId);

  const project = await Project.findById(projectId);

  if (!project) {
    throw new Error("Project not found");
  }

  if (data.name !== undefined) {
    const name = data.name.trim();

    if (name.length < 2 || name.length > 100) {
      throw new Error("Project name must be between 2 and 100 characters");
    }

    project.name = name;
  }

  if (data.description !== undefined) {
    const description = data.description.trim();

    if (description.length > 1000) {
      throw new Error("Description cannot exceed 1000 characters");
    }

    project.description = description;
  }

  await project.save();

  return project;
};

const deleteProject = async (projectId, userId) => {
  const membership = await requireMembership(projectId, userId);

  if (membership.role !== "owner") {
    throw new Error("Only the project owner can delete this project");
  }

  await ProjectMember.deleteMany({ project: projectId });
  await Project.findByIdAndDelete(projectId);

  return true;
};

const getProjectMembers = async (projectId, userId) => {
  await requireMembership(projectId, userId);

  return ProjectMember.find({ project: projectId })
    .populate("user", "name email avatar")
    .sort({ createdAt: 1 });
};

const addProjectMember = async (projectId, userId, email) => {
  await requireManager(projectId, userId);

  const normalizedEmail = email?.trim().toLowerCase();

  if (!normalizedEmail) {
    throw new Error("Member email is required");
  }

  const user = await User.findOne({
    email: normalizedEmail,
    isActive: true,
  });

  if (!user) {
    throw new Error("No active user found with this email");
  }

  const existingMember = await getMembership(projectId, user._id);

  if (existingMember) {
    throw new Error("This user is already a project member");
  }

  const membership = await ProjectMember.create({
    project: projectId,
    user: user._id,
    role: "member",
  });

  return ProjectMember.findById(membership._id).populate(
    "user",
    "name email avatar"
  );
};

const removeProjectMember = async (
  projectId,
  requesterId,
  memberId
) => {
  const requesterMembership = await requireManager(
    projectId,
    requesterId
  );

  if (!isValidId(memberId)) {
    throw new Error("Invalid member ID");
  }

  const targetMembership = await ProjectMember.findOne({
    project: projectId,
    user: memberId,
  });

  if (!targetMembership) {
    throw new Error("Project member not found");
  }

  if (targetMembership.role === "owner") {
    throw new Error("Project owner cannot be removed");
  }

  if (
    requesterMembership.role === "admin" &&
    targetMembership.role === "admin"
  ) {
    throw new Error("An admin cannot remove another admin");
  }

  await targetMembership.deleteOne();

  return true;
};

export {
  createProject,
  getMyProjects,
  getProjectById,
  updateProject,
  deleteProject,
  getProjectMembers,
  addProjectMember,
  removeProjectMember,
};
