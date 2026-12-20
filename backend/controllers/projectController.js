
import * as projectService from "../services/projectService.js";

const handleError = (res, error) => {
  const message = error.message || "Something went wrong";

  const statusCode =
    message === "Project not found" ||
    message === "Project member not found" ||
    message === "No active user found with this email"
      ? 404
      : message.includes("access") ||
          message.includes("permission") ||
          message.includes("Only the project owner") ||
          message.includes("cannot be removed") ||
          message.includes("cannot remove")
        ? 403
        : 400;

  return res.status(statusCode).json({
    success: false,
    message,
  });
};

export const createProject = async (req, res) => {
  try {
    const project = await projectService.createProject(
      req.user._id,
      req.body
    );

    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      project,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const getMyProjects = async (req, res) => {
  try {
    const projects = await projectService.getMyProjects(req.user._id);

    return res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const getProjectById = async (req, res) => {
  try {
    const project = await projectService.getProjectById(
      req.params.projectId,
      req.user._id
    );

    return res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const updateProject = async (req, res) => {
  try {
    const project = await projectService.updateProject(
      req.params.projectId,
      req.user._id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Project updated successfully",
      project,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const deleteProject = async (req, res) => {
  try {
    await projectService.deleteProject(
      req.params.projectId,
      req.user._id
    );

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const getProjectMembers = async (req, res) => {
  try {
    const members = await projectService.getProjectMembers(
      req.params.projectId,
      req.user._id
    );

    return res.status(200).json({
      success: true,
      count: members.length,
      members,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const addProjectMember = async (req, res) => {
  try {
    const member = await projectService.addProjectMember(
      req.params.projectId,
      req.user._id,
      req.body.email
    );

    return res.status(201).json({
      success: true,
      message: "Team member added successfully",
      member,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const removeProjectMember = async (req, res) => {
  try {
    await projectService.removeProjectMember(
      req.params.projectId,
      req.user._id,
      req.params.memberId
    );

    return res.status(200).json({
      success: true,
      message: "Team member removed successfully",
    });
  } catch (error) {
    return handleError(res, error);
  }
};
