import { Router } from "express";

import { createTask, deleteTask, updateTask, getAllTasks, updateTaskStatus   } from "../controllers/task.controller";

import { authMiddleware } from "../middleware/auth.middleware";

const router = Router();

router.use(authMiddleware);

router.get("/getAllTasks", getAllTasks)
router.post("/createTask", createTask);
router.delete("/deleteTask/:task_id", deleteTask)

// Change to /updateTaskInfo/ or /updateTaskDetails/
router.put("/updateTask/:task_id", updateTask);
router.put("/updateTaskStatus/:task_id", updateTaskStatus)

export default router;
