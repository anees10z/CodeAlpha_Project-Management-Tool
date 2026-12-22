
import { useEffect, useState, useCallback, useRef } from "react";
import {
  MessageCircle,
  Send,
  Trash2,
  Loader2,
  ChevronDown,
  ChevronUp,
  AlertCircle,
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

  // Keep track of comment IDs to prevent duplicate processing.
  const knownCommentIds = useRef(new Set());
  const deletedCommentIds = useRef(new Set());

  const addCommentLocally = useCallback((newComment) => {
    if (!newComment?._id) return;

    const id = String(newComment._id);

    if (
      knownCommentIds.current.has(id) ||
      deletedCommentIds.current.has(id)
    ) {
      return;
    }

    knownCommentIds.current.add(id);

    setComments((previous) => [...previous, newComment]);
    setCommentCount((previous) =>
      previous === null ? 1 : previous + 1
    );
  }, []);

  const removeCommentLocally = useCallback((commentId) => {
    if (!commentId) return;

    const id = String(commentId);

    if (deletedCommentIds.current.has(id)) return;

    deletedCommentIds.current.add(id);

    const existed = knownCommentIds.current.has(id);
    knownCommentIds.current.delete(id);

    setComments((previous) =>
      previous.filter(
        (comment) => String(comment._id) !== id
      )
    );

    // If comments haven't been loaded, the count can still
    // be updated when a remote deletion event arrives.
    if (existed || !loaded) {
      setCommentCount((previous) =>
        previous === null ? 0 : Math.max(0, previous - 1)
      );
    }
  }, [loaded]);

  const loadComments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/tasks/${taskId}/comments`);
      const fetchedComments = response.data.comments || [];

      knownCommentIds.current = new Set(
        fetchedComments.map((comment) => String(comment._id))
      );
      deletedCommentIds.current.clear();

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

  // Real-time comment events.
  useEffect(() => {
    if (!socket) return;

    const handleCommentCreated = (payload) => {
      if (String(payload.taskId) !== String(taskId)) return;

      addCommentLocally(payload.comment);
    };

    const handleCommentDeleted = (payload) => {
      if (String(payload.taskId) !== String(taskId)) return;

      const deletedId = payload.commentId || payload.comment?._id;

      if (!deletedId) return;

      removeCommentLocally(deletedId);
    };

    socket.on("comment:created", handleCommentCreated);
    socket.on("comment:deleted", handleCommentDeleted);

    return () => {
      socket.off("comment:created", handleCommentCreated);
      socket.off("comment:deleted", handleCommentDeleted);
    };
  }, [
    socket,
    taskId,
    addCommentLocally,
    removeCommentLocally,
  ]);

  const handleAddComment = async (e) => {
    e.preventDefault();

    const trimmedContent = content.trim();

    if (!trimmedContent || sending) return;

    try {
      setSending(true);
      setError("");

      const response = await api.post(
        `/tasks/${taskId}/comments`,
        { content: trimmedContent }
      );

      addCommentLocally(response.data.comment);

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
    if (
      !window.confirm("Are you sure you want to delete this comment?")
    ) {
      return;
    }

    try {
      setDeletingId(commentId);
      setError("");

      await api.delete(`/comments/${commentId}`);

      removeCommentLocally(commentId);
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

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "";

    return parsedDate.toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        className="flex w-full items-center justify-between rounded-lg text-sm font-medium text-slate-600 transition hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-300 dark:hover:text-indigo-400"
        aria-expanded={isOpen}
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
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600 dark:bg-red-950/50 dark:text-red-300"
            >
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-6 text-sm text-slate-500 dark:text-slate-400">
              <Loader2 size={17} className="animate-spin" />
              Loading comments...
            </div>
          ) : comments.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 px-3 py-6 text-center dark:border-slate-700">
              <MessageCircle
                size={23}
                className="mx-auto text-slate-300 dark:text-slate-600"
              />

              <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                No comments yet.
              </p>

              <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                Start the conversation with your team.
              </p>
            </div>
          ) : (
            <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
              {comments.map((comment) => (
                <div
                  key={comment._id}
                  className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                        {comment.author?.name
                          ?.charAt(0)
                          ?.toUpperCase() || "U"}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {comment.author?.name || "Unknown user"}
                        </p>

                        <p className="text-[10px] text-slate-400 dark:text-slate-500">
                          {formatDate(comment.createdAt)}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteComment(comment._id)}
                      disabled={deletingId === comment._id}
                      title="Delete comment"
                      aria-label="Delete comment"
                      className="rounded-md p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 disabled:opacity-50 dark:hover:bg-red-950"
                    >
                      {deletingId === comment._id ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Trash2 size={14} />
                      )}
                    </button>
                  </div>

                  <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-5 text-slate-600 dark:text-slate-300">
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
              aria-label="Write a comment"
              className="min-h-[42px] flex-1 resize-y rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:placeholder:text-slate-500 dark:focus:ring-indigo-950"
            />

            <button
              type="submit"
              disabled={!content.trim() || sending}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              title="Send comment"
              aria-label="Send comment"
            >
              {sending ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Send size={17} />
              )}
            </button>
          </form>

          <p className="text-right text-[10px] text-slate-400 dark:text-slate-500">
            {content.length}/1000 characters
          </p>
        </div>
      )}
    </div>
  );
}

export default TaskComments;
