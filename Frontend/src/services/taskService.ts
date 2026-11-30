import { apiFetch } from "../utils/api";
import type { newTask, Task, TaskUpdate } from "../utils/types";

export async function getAllTasks(): Promise<Task[]> {
  const response = await apiFetch("/tasks/getAllTasks", {
    method: "GET",
    cache: "no-store",
  });

  if (!response.ok) throw new Error(`Server error: ${response.status}`);

  return response.json() as Promise<Task[]>;
}

export async function createTask(task: newTask) {
  const response = await apiFetch("/tasks/createTask", {
    method: "POST",
    body: JSON.stringify(task),
  });

  if (!response.ok)
    throw new Error(`Server responded with status ${response.status}`);

  return response.json();
}

export async function updateRequest(
  task_id: string,
  { title, note, isPrivate }: TaskUpdate,
): Promise<Task> {
  const response = await apiFetch(`/tasks/updateTask/${task_id}`, {
    method: "PUT",
    body: JSON.stringify({ title, note, isPrivate }),
  });

  if (!response.ok) throw new Error(`Server error: ${response.status}`);

  return response.json() as Promise<Task>;
}

export async function deleteRequest(task_id: string) {
  const response = await apiFetch(`/tasks/deleteTask/${task_id}`, {
    method: "DELETE",
  });

  if (!response.ok) throw new Error(`Server error: ${response.status}`);

  return response.json() as Promise<Task>;
}

export async function updateTaskStatus(task_id: string, status: string) {
  if (status == "active") status = "done"
  else if (status == "done") status = "active"

  const response = await apiFetch(`/tasks/updateTaskStatus/${task_id}`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  })

  if (!response.ok) throw new Error(`Server error: ${response.status}`);

  return response.json() as Promise<Task>;
}

export function filterTasksByCategory(tasks: Task[]) {
  const regulars = tasks.filter((task) => task.isRegular);
  const uniques = tasks.filter(
    (task) => !task.isRegular &&
      task.status == "active" ||
      task.status == "done"
  );
  uniques.sort((a, b) => (a.status.localeCompare(b.status)))

  const pendings = tasks.filter((task) => task.status === "pending");

  return { regulars, uniques, pendings };
}

// function sortTasks(tasks: Task[]) {
  
//   const statusOrder: Record<string, number> = { 
//     active: 0, 
//     done: 1 
//   };

//   const sortedTasks = tasks.sort(
//     (a, b) => (statusOrder[a.status] ?? 99) - (statusOrder[b.status] ?? 99)
//   );
  
//   return sortTasks;
// }
// export function filterTasksByDay(tasks: Task[], day: Date) {
//   const dayTasks = tasks.filter(
//     (t) =>
//       (t.deadline && isSameDay(t.deadline, day)) ||
//       t.frequency != 0 ||
//       t.status === "pending",
//   );

//   return filterTasksByCategory(dayTasks);
// }

// export function isSameDay(deadline: string | Date, targetDate: Date): boolean {
//   const d = new Date(deadline);
//   return (
//     d.getFullYear() === targetDate.getFullYear() &&
//     d.getMonth() === targetDate.getMonth() &&
//     d.getDate() === targetDate.getDate()
//   );
// }
