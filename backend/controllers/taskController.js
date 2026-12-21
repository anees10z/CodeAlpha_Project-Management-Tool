
import {
  createTask,
  getProjectTasks,
  updateTask,
  deleteTask,
} from "../services/taskService.js";

export const createTaskController = async (req, res) => {
  try {
    const task = await createTask(
      req.params.projectId,
      req.user._id,
      req.body
    );

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      task,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const getProjectTasksController = async (req, res) => {
  try {
    const tasks = await getProjectTasks(
      req.params.projectId,
      req.user._id
    );

    res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateTaskController = async (req, res) => {
  try {
    const task = await updateTask(
      req.params.taskId,
      req.user._id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      task,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteTaskController = async (req, res) => {
  try {
    const result = await deleteTask(
      req.params.taskId,
      req.user._id
    );

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
