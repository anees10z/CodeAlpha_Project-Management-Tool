
import { useEffect, useState, useCallback } from "react";
import {
  MessageCircle,
  Send,
  Trash2,
  Loader2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import api from "../../lib/api";
import { useAuth } from "../../context/AuthContext";

function TaskComments({ task }) {
  const { socket } = useAuth();

  const [isOpen, setIsOpen] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentCount, setCommentCount] = useState(null);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  const taskId = task._id;

  const loadComments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/tasks/${taskId}/comments`);
      const fetchedComments = response.data.comments || [];

      setComments(fetchedComments);
      setCommentCount(fetchedComments.length);
      setLoaded(true);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load comments."
      );
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  // Fetch comment count when the task card loads.
  useEffect(() => {
    let cancelled = false;

    const loadCommentCount = async () => {
      try {
        const response = await api.get(
          `/tasks/${taskId}/comments/count`
        );

        if (!cancelled) {
          setCommentCount(response.data.count);
        }
      } catch {
        if (!cancelled) {
          setCommentCount(null);
        }
      }
    };

    loadCommentCount();

    return () => {
      cancelled = true;
    };
  }, [taskId]);

  // Load comments when the section is opened.
  useEffect(() => {
    if (isOpen && !loaded) {
      loadComments();
    }
  }, [isOpen, loaded, loadComments]);

  // Listen for real-time comment events.
  useEffect(() => {
    if (!socket) return;

    const handleCommentCreated = (payload) => {
      if (String(payload.taskId) !== String(taskId)) return;

      const newComment = payload.comment;

      if (!newComment?._id) return;

      setComments((previous) => {
        const alreadyExists = previous.some(
          (comment) =>
            String(comment._id) === String(newComment._id)
        );

        if (alreadyExists) return previous;

        return [...previous, newComment];
      });

      setCommentCount((previous) =>
        previous === null ? 1 : previous + 1
      );
    };

    const handleCommentDeleted = (payload) => {
      if (String(payload.taskId) !== String(taskId)) return;

      const deletedId = payload.commentId || payload.comment?._id;

      if (!deletedId) return;

      setComments((previous) => {
        const existed = previous.some(
          (comment) => String(comment._id) === String(deletedId)
        );

        if (existed) {
          setCommentCount((count) =>
            count === null ? 0 : Math.max(0, count - 1)
          );
        } else if (!loaded) {
          setCommentCount((count) =>
            count === null ? 0 : Math.max(0, count - 1)
          );
        }

        return previous.filter(
          (comment) => String(comment._id) !== String(deletedId)
        );
      });
    };

    socket.on("comment:created", handleCommentCreated);
    socket.on("comment:deleted", handleCommentDeleted);

    return () => {
      socket.off("comment:created", handleCommentCreated);
      socket.off("comment:deleted", handleCommentDeleted);
    };
  }, [socket, taskId, loaded]);

  const handleAddComment = async (e) => {
    e.preventDefault();

    const trimmedContent = content.trim();

    if (!trimmedContent) return;

    try {
      setSending(true);
      setError("");

      const response = await api.post(
        `/tasks/${taskId}/comments`,
        { content: trimmedContent }
      );

      const newComment = response.data.comment;

      // Avoid duplicate comments if Socket.IO already delivered it.
      setComments((previous) => {
        const exists = previous.some(
          (comment) =>
            String(comment._id) === String(newComment._id)
        );

        return exists ? previous : [...previous, newComment];
      });

      setCommentCount((previous) =>
        previous === null ? 1 : previous + 1
      );

      setContent("");
      setLoaded(true);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to add comment."
      );
    } finally {
      setSending(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(commentId);
      setError("");

      await api.delete(`/comments/${commentId}`);

      // Remove locally. The socket event is safely de-duplicated.
      setComments((previous) => {
        const existed = previous.some(
          (comment) => String(comment._id) === String(commentId)
        );

        if (existed) {
          setCommentCount((count) =>
            count === null ? 0 : Math.max(0, count - 1)
          );
        }

        return previous.filter(
          (comment) => String(comment._id) !== String(commentId)
        );
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete comment."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="mt-4 border-t border-slate-100 pt-3">
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        className="flex w-full items-center justify-between text-sm font-medium text-slate-600 transition hover:text-indigo-600"
      >
        <span className="flex items-center gap-2">
          <MessageCircle size={16} />
          Comments ({commentCount === null ? "..." : commentCount})
        </span>

        {isOpen ? (
          <ChevronUp size={17} />
        ) : (
          <ChevronDown size={17} />
        )}
      </button>

      {isOpen && (
        <div className="mt-3 space-y-3">
          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
              {error}
            </p>
          )}

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-5 text-sm text-slate-500">
              <Loader2 size={16} className="animate-spin" />
              Loading comments...
            </div>
          ) : comments.length === 0 ? (
            <p className="py-3 text-center text-xs text-slate-400">
              No comments yet. Start the conversation.
            </p>
          ) : (
            <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
              {comments.map((comment) => (
                <div
                  key={comment._id}
                  className="rounded-xl bg-slate-50 p-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                        {comment.author?.name
                          ?.charAt(0)
                          ?.toUpperCase() || "U"}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-slate-800">
                          {comment.author?.name || "Unknown user"}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {formatDate(comment.createdAt)}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleDeleteComment(comment._id)
                      }
                      disabled={deletingId === comment._id}
                      title="Delete comment"
                      className="rounded-md p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    >
                      {deletingId === comment._id ? (
                        <Loader2
                          size={14}
                          className="animate-spin"
                        />
                      ) : (
                        <Trash2 size={14} />
                      )}
                    </button>
                  </div>

                  <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-600">
                    {comment.content}
                  </p>
                </div>
              ))}
            </div>
          )}

          <form
            onSubmit={handleAddComment}
            className="flex items-end gap-2"
          >
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write a comment..."
              maxLength={1000}
              rows={2}
              className="min-h-[42px] flex-1 resize-y rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />

            <button
              type="submit"
              disabled={!content.trim() || sending}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              title="Send comment"
            >
              {sending ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Send size={17} />
              )}
            </button>
          </form>

          <p className="text-right text-[10px] text-slate-400">
            {content.length}/1000 characters
          </p>
        </div>
      )}
    </div>
  );
}

export default TaskComments;
