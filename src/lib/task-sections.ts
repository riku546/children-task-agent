import { daysFromToday } from "./date.ts";
import type { TaskRecord } from "./types.ts";

type DatedTask = Pick<TaskRecord, "status" | "dueDate">;

export type OpenTaskSections<T> = {
  /** 期日を過ぎた未完了。古い順 */
  overdue: T[];
  today: T[];
  tomorrow: T[];
  /** 明後日以降と、期日のない未完了。期日の早い順、期日なしは最後 */
  later: T[];
};

export function compareDueDate(a: DatedTask, b: DatedTask) {
  if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
  if (a.dueDate) return -1;
  if (b.dueDate) return 1;
  return 0;
}

/** 未完了のタスクを、期限切れ・今日・明日・それ以降に分ける。完了済みは含めない */
export function sortOpenTasks<T extends DatedTask>(
  tasks: T[],
  now: Date = new Date()
): OpenTaskSections<T> {
  const sections: OpenTaskSections<T> = { overdue: [], today: [], tomorrow: [], later: [] };
  for (const task of tasks) {
    if (task.status === "DONE") continue;
    const days = daysFromToday(task.dueDate, now);
    if (days === null) sections.later.push(task);
    else if (days < 0) sections.overdue.push(task);
    else if (days === 0) sections.today.push(task);
    else if (days === 1) sections.tomorrow.push(task);
    else sections.later.push(task);
  }
  sections.overdue.sort(compareDueDate);
  sections.later.sort(compareDueDate);
  return sections;
}
