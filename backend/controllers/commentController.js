import {
  getTaskComments,
  getTaskCommentCount,
  createComment,
  deleteComment,
} from "../services/commentService.js";

export const getTaskCommentsController = async (req, res) => {
  try {
    const comments = await getTaskComments(
      req.params.taskId,
      req.user._id
    );

    return res.status(200).json({
      success: true,
      count: comments.length,
      comments,
    });
  } catch (error) {
    return res.status(error.statusCode || 400).json({
      success: false,
      message: error.message || "Failed to fetch comments.",
    });
  }
};

export const getTaskCommentCountController = async (req, res) => {
  try {
    const count = await getTaskCommentCount(
      req.params.taskId,
      req.user._id
    );

    return res.status(200).json({
      success: true,
      count,
    });
  } catch (error) {
    return res.status(error.statusCode || 400).json({
      success: false,
      message: error.message || "Failed to fetch comment count.",
    });
  }
};

export const createCommentController = async (req, res) => {
  try {
    const comment = await createComment(
      req.params.taskId,
      req.user._id,
      req.body.content
    );

    return res.status(201).json({
      success: true,
      message: "Comment added successfully.",
      comment,
    });
  } catch (error) {
    return res.status(error.statusCode || 400).json({
      success: false,
      message: error.message || "Failed to add comment.",
    });
  }
};

export const deleteCommentController = async (req, res) => {
  try {
    const result = await deleteComment(
      req.params.commentId,
      req.user._id
    );

    return res.status(200).json({
      success: true,
      message: "Comment deleted successfully.",
      ...result,
    });
  } catch (error) {
    return res.status(error.statusCode || 400).json({
      success: false,
      message: error.message || "Failed to delete comment.",
    });
  }
};