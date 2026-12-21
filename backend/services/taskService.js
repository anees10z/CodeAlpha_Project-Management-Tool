
import mongoose from "mongoose";
import Task from "../models/Task.js";
import ProjectMember from "../models/ProjectMember.js";

const getMembership = async (projectId, userId) => {
  if (!mongoose.isValidObjectId(projectId)) {
    throw new Error("Invalid project ID");
  }

  const membership = await ProjectMember.findOne({
    project: projectId,
    user: userId,
  });

  if (!membership) {
    throw new Error("You are not a member of this project");
  }

  return membership;
};

const validateAssignee = async (projectId, assignedTo) => {
  if (!assignedTo) return null;

  if (!mongoose.isValidObjectId(assignedTo)) {
    throw new Error("Invalid assigned user ID");
  }

  const membership = await ProjectMember.findOne({
    project: projectId,
    user: assignedTo,
  });

  if (!membership) {
    throw new Error("Assignee must be a member of this project");
  }

  return assignedTo;
};

const populateTask = (query) =>
  query
    .populate("assignedTo", "name email avatar")
    .populate("createdBy", "name email avatar");

export const createTask = async (projectId, userId, data) => {
  await getMembership(projectId, userId);

  const title = data.title?.trim();

  if (!title) {
    throw new Error("Task title is required");
  }

  const assignedTo = await validateAssignee(
    projectId,
    data.assignedTo || null
  );

  const task = await Task.create({
    project: projectId,
    title,
    description: data.description || "",
    assignedTo,
    createdBy: userId,
    status: data.status || "todo",
    priority: data.priority || "medium",
    dueDate: data.dueDate || null,
  });

  return populateTask(Task.findById(task._id));
};

export const getProjectTasks = async (projectId, userId) => {
  await getMembership(projectId, userId);

  return populateTask(
    Task.find({ project: projectId }).sort({ createdAt: -1 })
  );
};

export const updateTask = async (taskId, userId, data) => {
  if (!mongoose.isValidObjectId(taskId)) {
    throw new Error("Invalid task ID");
  }

  const task = await Task.findById(taskId);

  if (!task) {
    throw new Error("Task not found");
  }

  const membership = await getMembership(task.project, userId);

  const isAdmin =
    membership.role === "owner" || membership.role === "admin";

  const isCreator = task.createdBy.toString() === userId.toString();
  const isAssignee =
    task.assignedTo?.toString() === userId.toString();

  if (!isAdmin && !isCreator && !isAssignee) {
    throw new Error("You do not have permission to update this task");
  }

  // Assigned members can only change task status.
  if (isAssignee && !isAdmin && !isCreator) {
    if (!data.status) {
      throw new Error("Assigned members can only update task status");
    }

    task.status = data.status;
  } else {
    if (data.title !== undefined) {
      const title = data.title.trim();
      if (!title) throw new Error("Task title is required");
      task.title = title;
    }

    if (data.description !== undefined) {
      task.description = data.description;
    }

    if (data.status !== undefined) task.status = data.status;
    if (data.priority !== undefined) task.priority = data.priority;

    if (data.dueDate !== undefined) {
      task.dueDate = data.dueDate || null;
    }

    if (data.assignedTo !== undefined) {
      task.assignedTo = await validateAssignee(
        task.project,
        data.assignedTo
      );
    }
  }

  await task.save();

  return populateTask(Task.findById(task._id));
};

export const deleteTask = async (taskId, userId) => {
  if (!mongoose.isValidObjectId(taskId)) {
    throw new Error("Invalid task ID");
  }

  const task = await Task.findById(taskId);

  if (!task) {
    throw new Error("Task not found");
  }

  const membership = await getMembership(task.project, userId);

  const isAdmin =
    membership.role === "owner" || membership.role === "admin";

  const isCreator = task.createdBy.toString() === userId.toString();

  if (!isAdmin && !isCreator) {
    throw new Error("You do not have permission to delete this task");
  }

  await task.deleteOne();

  return { message: "Task deleted successfully" };
};
