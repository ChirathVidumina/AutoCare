import { Pencil, Plus, Trash2 } from "lucide-react";
import type { JobTask, TaskStatus } from "../../types/operations";
import { formatLKR } from "../../utils/formatters";
import Badge, { badgeToneFor } from "../ui/Badge";

export interface TasksTableProps {
  tasks: JobTask[];
  isEditable: boolean;
  onAddService: () => void;
  onEditTask: (task: JobTask) => void;
  onRemoveTask: (taskId: string) => void;
  onStatusChange: (task: JobTask, nextStatus: TaskStatus) => void;
}

export default function TasksTable({
  tasks,
  isEditable,
  onAddService,
  onEditTask,
  onRemoveTask,
  onStatusChange,
}: TasksTableProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <h2 className="text-base font-semibold text-[#111827]">Services & Labour</h2>
        {isEditable && (
          <button
            type="button"
            onClick={onAddService}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#1e3a8a] hover:bg-slate-50 print:hidden"
          >
            <Plus size={14} aria-hidden="true" />
            Add Service
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-[#566174]">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Service</th>
              <th className="px-4 py-3">Mechanic</th>
              <th className="px-4 py-3 text-right">Est. hrs</th>
              <th className="px-4 py-3 text-right">Actual hrs</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Labour cost</th>
              {isEditable && (
                <th className="px-4 py-3 text-right print:hidden">Actions</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-[#111827]">
            {tasks.map((task, idx) => (
              <tr key={task.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3.5 text-[#566174]">{idx + 1}</td>
                <td className="px-4 py-3.5 font-medium">{task.name}</td>
                <td
                  className={`px-4 py-3.5 ${
                    task.mechanic ? "text-[#111827]" : "italic text-slate-400"
                  }`}
                >
                  {task.mechanic || "Unassigned"}
                </td>
                <td className="px-4 py-3.5 text-right text-[#566174]">
                  {task.estHours}
                </td>
                <td className="px-4 py-3.5 text-right text-[#566174]">
                  {task.actualHours !== undefined ? task.actualHours : "—"}
                </td>
                <td className="px-4 py-3.5">
                  {isEditable ? (
                    <select
                      aria-label={`Status of ${task.name}`}
                      value={task.status}
                      onChange={(e) =>
                        onStatusChange(task, e.target.value as TaskStatus)
                      }
                      className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-[#111827] outline-none focus:border-[#1e3a8a]"
                    >
                      <option value="Pending">Pending</option>
                      <option value="In progress">In progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  ) : (
                    <Badge tone={badgeToneFor(task.status)} dot>
                      {task.status}
                    </Badge>
                  )}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-right font-medium">
                  {formatLKR(task.labourCost)}
                </td>
                {isEditable && (
                  <td className="whitespace-nowrap px-4 py-3.5 text-right print:hidden">
                    <div className="inline-flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onEditTask(task)}
                        aria-label={`Edit ${task.name}`}
                        className="text-slate-500 hover:text-[#1e3a8a]"
                      >
                        <Pencil size={15} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveTask(task.id)}
                        aria-label={`Remove ${task.name}`}
                        className="text-slate-500 hover:text-red-600"
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}

            {tasks.length === 0 && (
              <tr>
                <td
                  colSpan={isEditable ? 8 : 7}
                  className="px-4 py-8 text-center text-sm text-[#566174]"
                >
                  No services added yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}