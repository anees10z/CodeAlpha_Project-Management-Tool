
import mongoose from "mongoose";
import Comment from "../models/Comment.js";
import Task from "../models/Task.js";
import ProjectMember from "../models/ProjectMember.js";
import { createNotification } from "./notificationService.js";
import { getIO } from "../sockets/socketServer.js";

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const validateObjectId = (id, fieldName) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createError(`Invalid ${fieldName}.`);
  }
};

const getTaskAndMembership = async (taskId, userId) => {
  validateObjectId(taskId, "task ID");

  const task = await Task.findById(taskId);

  if (!task) {
    throw createError("Task not found.", 404);
  }

  const membership = await ProjectMember.findOne({
    project: task.project,
    user: userId,
  });

  if (!membership) {
    throw createError("You are not a member of this project.", 403);
  }

  return { task, membership };
};

const populateComment = (query) =>
  query.populate("author", "name email avatar");

// Prevent notification failures from breaking comment creation.
const sendNotificationSafely = async (notificationData) => {
  try {
    await createNotification(notificationData);
  } catch (error) {
    console.error("Comment notification error:", error.message);
  }
};

const emitCommentEvent = (projectId, event, payload) => {
  try {
    getIO()
      .to(`project:${projectId.toString()}`)
      .emit(event, payload);
  } catch (error) {
    console.error("Comment socket event error:", error.message);
  }
};

export const getTaskComments = async (taskId, userId) => {
  await getTaskAndMembership(taskId, userId);

  return populateComment(
    Comment.find({ task: taskId }).sort({ createdAt: 1 })
  );
};

export const getTaskCommentCount = async (taskId, userId) => {
  await getTaskAndMembership(taskId, userId);

  return Comment.countDocuments({ task: taskId });
};

export const createComment = async (taskId, userId, content) => {
  const { task } = await getTaskAndMembership(taskId, userId);

  if (typeof content !== "string" || !content.trim()) {
    throw createError("Comment cannot be empty.");
  }

  const cleanContent = content.trim();

  if (cleanContent.length > 1000) {
    throw createError("Comment cannot exceed 1000 characters.");
  }

  const comment = await Comment.create({
    task: task._id,
    project: task.project,
    author: userId,
    content: cleanContent,
  });

  // Notify the task creator and assignee about the new comment.
  // The commenter will not receive their own notification.
  const recipients = [
    task.createdBy,
    task.assignedTo,
  ].filter(Boolean);

  const uniqueRecipients = [
    ...new Set(
      recipients
        .map((id) => id.toString())
        .filter((id) => id !== userId.toString())
    ),
  ];

  await Promise.all(
    uniqueRecipients.map((recipient) =>
      sendNotificationSafely({
        recipient,
        sender: userId,
        project: task.project,
        task: task._id,
        type: "new_comment",
        message: `A new comment was added to task: ${task.title}`,
      })
    )
  );

  const populatedComment = await populateComment(
    Comment.findById(comment._id)
  );

  emitCommentEvent(task.project, "comment:created", {
    comment: populatedComment,
    taskId: task._id.toString(),
    projectId: task.project.toString(),
    actorId: userId.toString(),
  });

  return populatedComment;
};

export const deleteComment = async (commentId, userId) => {
  validateObjectId(commentId, "comment ID");

  const comment = await Comment.findById(commentId);

  if (!comment) {
    throw createError("Comment not found.", 404);
  }

  const membership = await ProjectMember.findOne({
    project: comment.project,
    user: userId,
  });

  if (!membership) {
    throw createError("You are not a member of this project.", 403);
  }

  const isAuthor = comment.author.toString() === userId.toString();
  const canModerate = ["owner", "admin"].includes(membership.role);

  if (!isAuthor && !canModerate) {
    throw createError(
      "You can only delete your own comments. Project owners and admins can moderate comments.",
      403
    );
  }

  const deletedCommentId = comment._id.toString();
  const taskId = comment.task.toString();
  const projectId = comment.project.toString();

  await Comment.findByIdAndDelete(commentId);

  emitCommentEvent(projectId, "comment:deleted", {
    commentId: deletedCommentId,
    taskId,
    projectId,
    actorId: userId.toString(),
  });

  return { commentId };
};
