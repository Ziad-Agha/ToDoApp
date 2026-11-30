import { useState } from "react";
import { FaPlus } from "react-icons/fa6";
import TaskForm from "./TaskForm";
import { createPortal } from "react-dom";
import { deleteRequest, filterTasksByCategory, updateTaskStatus } from "../services/taskService";
import { useTaskStore } from "../assets/store";
import TaskUpdateForm from "./TaskUpdateForm";
import type { Task } from "../utils/types";
import { Pencil, Trash2 } from "lucide-react";
import { HiMiniXMark } from "react-icons/hi2";

export default function DailyView() {
  const rawTasks = useTaskStore((s) => s.tasks);

  return (
    <TaskSection rawTasks={rawTasks} />
  );
}

function TaskSection({ rawTasks }: { rawTasks: Task[] }) {
  const isFormOpen = useTaskStore((state) => state.isFormOpen);
  const tasks = filterTasksByCategory(rawTasks);

  return (
    <main className="p-8 w-120 self-center">
      <div className="text-subnav flex justify-between">
        <h2>To Dos</h2>
        <NewTaskButton />
      </div>
      <div className="bg-taskcard border rounded-xs flex flex-col gap-1.5 p-1.5 h-120 overflow-auto">
        {tasks.uniques.map((task) => (
          <TaskBox key={task.task_id} task={task} />
        ))}
        <hr />
        {tasks.regulars.map((task) => (
          <TaskBox key={task.task_id} task={task} />
        ))}
      </div>
      {isFormOpen === true &&
        createPortal(
          <div className="fixed inset-0 z-70 flex items-center justify-center bg-black/50">
            <TaskForm />
          </div>,
          document.body,
        )}
    </main>
  );
}

function TaskBox({ task }: { task: Task }) {
  const isUpdateFormOpen = useTaskStore((state) => state.isUpdateFormOpen);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // CSS: Active/Done Tasks
  const boxStyle = "border border-taskcard-border rounded-xs grid grid-cols-[65px_1fr_80px] h-20 py-3 overflow-hidden "
  const status = {
    active: "bg-backdrop text-text-dark",
    done: "bg-backdrop/50 text-text-dark/50"
  }
  // Toggling Task Status
  const updateTask = useTaskStore((s) => s.updateTask);
  async function handleToggle() {
    const updatedTask = await updateTaskStatus(task.task_id, task.status);
    console.log("from backend:", updatedTask);
    updateTask(updatedTask);
    setIsMenuOpen(false)
  }

  return (
    <article
      // key={`${task.task_id}-${task.status}`}
      className={`${boxStyle} ${status[task.status == "done" ? "done" : "active"]}`}
      onMouseEnter={() => setIsMenuOpen(true)}
      onMouseLeave={() => setIsMenuOpen(false)}
    >
      <div className="flex justify-center py-1">
        <input
          id="ripple-on"
          type="checkbox"
          className="h-6 w-6 border rounded-xs accent-sub-nav/90"
          checked={task.status === "done"}
          onChange={handleToggle}
        />
      </div>

      <div className="flex flex-col min-w-0 text-left h-full relative ">
        {isMenuOpen && <TaskMenu task={task} />}
        {isUpdateFormOpen === task.task_id &&
          createPortal(
            <div className="fixed inset-0 z-70 flex items-center justify-center bg-black/50">
              <TaskUpdateForm
                task_id={task.task_id}
                title={task.title}
                note={task.note}
                isPrivate={task.isPrivate}
                onClose={() => setIsMenuOpen(false)}
              />
            </div>,
            document.body,
          )}
        <span>{task.title}</span>
        {task.note && <span className="text-sm opacity-50 block truncate" >{task.note}</span>}
      </div>
      <div className="flex flex-col pt-2">
        <Coin value={task.value} />
      </div>
    </article>
  );
}

export function Coin({ size = 32, outerColor = "#da9d43", innerColor = "#f6ca79", value = 1 }) {
  const center = size / 2;
  const outerRadius = size / 2;
  const innerRadius = size * 0.35;

  return (<div className="flex items-center justify-center relative">
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={center} cy={center} r={outerRadius} fill={outerColor} />
      <circle cx={center} cy={center} r={innerRadius} fill={innerColor} />
    </svg>
    <span className="text-coin-value font-semibold text-xs absolute">
      {value}
    </span>
  </div>

  );
}

function NewTaskButton() {
  const openForm = useTaskStore((state) => state.openForm);

  return (
    <button
      className="p-1 text-subnav/70 hover:text-subnav"
      onClick={() => openForm()}
    >
      <FaPlus size={30} />
    </button>
  );
}

// returns a small menu for updating and deleting tasks
export function TaskMenu({ task }: { task: Task }) {
  const openUpdateForm = useTaskStore((state) => state.openUpdateForm);
  const [isAlertOpen, setIsAlertOpen] = useState(false);

  return (
    <div className="absolute top-1.5 right-0 flex flex-col gap-2 text-black/70">
      <button
        className="hover:text-blue-600/70 z-60"
        onClick={() => {
          openUpdateForm(task.task_id);
        }}
      >
        <Pencil size={20} />
      </button>
      <button
        className="hover:text-red-800/70 z-60"
        onClick={() => setIsAlertOpen(true)}
      >
        <Trash2 size={20} />
      </button>
      {isAlertOpen && (
        <DeleteAlert task={task} onClose={() => setIsAlertOpen(false)} />
      )}
    </div>
  );
}

function DeleteAlert({ task, onClose }: { task: Task; onClose: () => void }) {
  const deleteTask = useTaskStore((state) => state.deleteTask);

  return createPortal(
    <div className="fixed inset-0 z-70 flex items-center justify-center bg-black/50">
      <div className="bg-backdrop rounded-xl p-8 flex flex-col gap-6 w-80 shadow-lg relative">
        <button
          className="text-text-dark/50 absolute top-3 right-3 hover:text-red-500 transition-colors"
          onClick={onClose}
        >
          <HiMiniXMark size={22} />
        </button>

        <p className="text-text-dark text-lg font-semibold text-center">
          Are you sure you want to delete "{task.title}"?
        </p>

        <div className="flex flex-row gap-3 justify-center">
          <button
            className="bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-6 rounded transition-colors"
            onClick={() => {
              deleteRequest(task.task_id);
              deleteTask(task.task_id);
            }}
          >
            Yes
          </button>
          <button
            className="bg-nav hover:bg-subnav text-backdrop font-medium py-2 px-6 rounded transition-colors"
            onClick={() => onClose()}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

// function calculateTimeLeft(task: Task) {
//   let timeLeftString;
//   if (!task.isRegular) {
//     const tonight = new Date();
//     tonight.setHours(0, 0, 0, 0);
//     return calculateHours(86400000 + tonight.getTime() - new Date().getTime());
//   }

//   const today = new Date();
//   const taskDate = new Date(task.deadline);
//   const timeLeft = taskDate.getTime() - today.getTime();
//   timeLeftString =
//     timeLeft > 86400000 ? calculateDays(timeLeft) : calculateHours(timeLeft);
//   if (timeLeft < 0) timeLeftString = `0h left`;
//   return timeLeftString;
// }

// function calculateDays(timeLeft: number): string {
//   return `${Math.round(timeLeft / 86400000)}d left`;
// }

// function calculateHours(timeLeft: number): string {
//   return `${Math.round(timeLeft / 3600000)}h left`;
// }
