import mongoose from "mongoose";
import Comment from "../models/Comment.js";
import Task from "../models/Task.js";
import ProjectMember from "../models/ProjectMember.js";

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

  return populateComment(Comment.findById(comment._id));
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

  await Comment.findByIdAndDelete(commentId);

  return { commentId };
};