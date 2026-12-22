
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { useLocation } from "react-router-dom";
import { io } from "socket.io-client";

import api from "../lib/api";
import NotificationCenter from "../components/notifications/NotificationCenter";

const AuthContext = createContext(null);

const backendURL = import.meta.env.VITE_API_URL || "";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await api.get("/auth/me");
        setUser(response.data.user);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  useEffect(() => {
    if (!user?._id) {
      setSocket(null);
      return;
    }

    const socketConnection = io(backendURL || "/", {
      path: "/socket.io",
      withCredentials: true,
      autoConnect: false,
    });

    socketConnection.on("connect", () => {
      console.log(
        "WorkSphere socket connected:",
        socketConnection.id
      );
    });

    socketConnection.on("connect_error", (error) => {
      console.error(
        "Socket connection failed:",
        error.message
      );
    });

    socketConnection.on("disconnect", (reason) => {
      console.log("Socket disconnected:", reason);
    });

    setSocket(socketConnection);
    socketConnection.connect();

    return () => {
      socketConnection.disconnect();
      setSocket(null);
    };
  }, [user?._id]);

  const register = async (userData) => {
    const response = await api.post(
      "/auth/register",
      userData
    );

    setUser(response.data.user);
    return response.data;
  };

  const login = async (credentials) => {
    const response = await api.post(
      "/auth/login",
      credentials
    );

    setUser(response.data.user);
    return response.data;
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        socket,
        isAuthenticated: Boolean(user),
        register,
        login,
        logout,
      }}
    >
      <ProjectRoomConnection />
      <NotificationCenter user={user} socket={socket} />
      {children}
    </AuthContext.Provider>
  );
};

const ProjectRoomConnection = () => {
  const { socket, isAuthenticated } = useAuth();
  const { pathname } = useLocation();

  const match = pathname.match(/^\/projects\/([^/]+)\/?$/);
  const projectId = match?.[1] || null;

  useEffect(() => {
    if (!socket || !isAuthenticated || !projectId) {
      return;
    }

    const joinProject = () => {
      socket.emit(
        "project:join",
        { projectId },
        (response) => {
          if (response?.success) {
            console.log("Joined project room:", projectId);
          } else {
            console.warn(
              "Unable to join project room:",
              response?.message || "Unknown error"
            );
          }
        }
      );
    };

    if (socket.connected) {
      joinProject();
    }

    socket.on("connect", joinProject);

    return () => {
      socket.off("connect", joinProject);

      if (socket.connected) {
        socket.emit("project:leave", { projectId });
        console.log("Left project room:", projectId);
      }
    };
  }, [socket, isAuthenticated, projectId]);

  return null;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
};
