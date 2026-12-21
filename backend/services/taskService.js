
import mongoose from "mongoose";
import Task from "../models/Task.js";
import ProjectMember from "../models/ProjectMember.js";
import { createNotification } from "./notificationService.js";
import { getIO } from "../sockets/socketServer.js";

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

// Prevent notification failures from breaking task operations.
const sendNotificationSafely = async (notificationData) => {
  try {
    await createNotification(notificationData);
  } catch (error) {
    console.error("Task notification error:", error.message);
  }
};

const emitTaskEvent = (projectId, event, payload) => {
  try {
    getIO()
      .to(`project:${projectId.toString()}`)
      .emit(event, payload);
  } catch (error) {
    console.error("Task socket event error:", error.message);
  }
};

const sameId = (first, second) => {
  if (!first || !second) return false;
  return first.toString() === second.toString();
};

const notifyUsers = async ({
  recipients,
  sender,
  project,
  task,
  type,
  message,
}) => {
  const uniqueRecipients = [
    ...new Set(
      recipients
        .filter(Boolean)
        .map((id) => id.toString())
        .filter((id) => id !== sender.toString())
    ),
  ];

  await Promise.all(
    uniqueRecipients.map((recipient) =>
      sendNotificationSafely({
        recipient,
        sender,
        project,
        task,
        type,
        message,
      })
    )
  );
};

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

  // Notify the newly assigned user.
  if (assignedTo && !sameId(assignedTo, userId)) {
    await sendNotificationSafely({
      recipient: assignedTo,
      sender: userId,
      project: projectId,
      task: task._id,
      type: "task_assigned",
      message: `You have been assigned to task: ${title}`,
    });
  }

  const populatedTask = await populateTask(
    Task.findById(task._id)
  );

  emitTaskEvent(projectId, "task:created", {
    task: populatedTask,
    projectId: projectId.toString(),
    actorId: userId.toString(),
  });

  return populatedTask;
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

  const previousAssignee = task.assignedTo
    ? task.assignedTo.toString()
    : null;

  // Assigned members can only change task status.
  if (isAssignee && !isAdmin && !isCreator) {
    if (!data.status) {
      throw new Error("Assigned members can only update task status");
    }

    task.status = data.status;
  } else {
    if (data.title !== undefined) {
      const title = data.title.trim();

      if (!title) {
        throw new Error("Task title is required");
      }

      task.title = title;
    }

    if (data.description !== undefined) {
      task.description = data.description;
    }

    if (data.status !== undefined) {
      task.status = data.status;
    }

    if (data.priority !== undefined) {
      task.priority = data.priority;
    }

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

  const newAssignee = task.assignedTo
    ? task.assignedTo.toString()
    : null;

  const assignmentChanged = previousAssignee !== newAssignee;

  // Notify the newly assigned user when assignment changes.
  if (
    assignmentChanged &&
    newAssignee &&
    newAssignee !== userId.toString()
  ) {
    await sendNotificationSafely({
      recipient: newAssignee,
      sender: userId,
      project: task.project,
      task: task._id,
      type: "task_assigned",
      message: `You have been assigned to task: ${task.title}`,
    });
  }

  // Notify relevant users when the task is updated.
  const updateRecipients = [task.createdBy];

  if (task.assignedTo) {
    updateRecipients.push(task.assignedTo);
  }

  if (assignmentChanged && previousAssignee) {
    updateRecipients.push(previousAssignee);
  }

  await notifyUsers({
    recipients: updateRecipients,
    sender: userId,
    project: task.project,
    task: task._id,
    type: "task_updated",
    message: `Task "${task.title}" has been updated.`,
  });

  const populatedTask = await populateTask(
    Task.findById(task._id)
  );

  emitTaskEvent(task.project, "task:updated", {
    task: populatedTask,
    projectId: task.project.toString(),
    actorId: userId.toString(),
  });

  return populatedTask;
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

  const projectId = task.project.toString();
  const deletedTaskId = task._id.toString();

  await task.deleteOne();

  emitTaskEvent(projectId, "task:deleted", {
    taskId: deletedTaskId,
    projectId,
    actorId: userId.toString(),
  });

  return { message: "Task deleted successfully" };
};
