import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { sortOpenTasks } from "./task-sections.ts";

const now = new Date(2026, 11, 17, 9, 0);

type Task = { id: string; status: "TODO" | "DONE"; dueDate: string | null };
const task = (id: string, dueDate: string | null, status: Task["status"] = "TODO"): Task => ({
  id,
  status,
  dueDate
});

const ids = (tasks: Task[]) => tasks.map((item) => item.id);

describe("sortOpenTasks", () => {
  const tasks = [
    task("later", "2026-12-25"),
    task("none", null),
    task("overdue-new", "2026-12-16"),
    task("today", "2026-12-17"),
    task("tomorrow", "2026-12-18"),
    task("overdue-old", "2026-11-30"),
    task("done-overdue", "2026-12-01", "DONE"),
    task("done-today", "2026-12-17", "DONE"),
    task("soon", "2026-12-19")
  ];

  it("期限切れ・今日・明日・それ以降に分ける", () => {
    const sections = sortOpenTasks(tasks, now);
    assert.deepEqual(ids(sections.overdue), ["overdue-old", "overdue-new"]);
    assert.deepEqual(ids(sections.today), ["today"]);
    assert.deepEqual(ids(sections.tomorrow), ["tomorrow"]);
    assert.deepEqual(ids(sections.later), ["soon", "later", "none"]);
  });

  it("完了済みは、期日を過ぎていてもどこにも入れない", () => {
    const sections = sortOpenTasks(tasks, now);
    const all = [...sections.overdue, ...sections.today, ...sections.tomorrow, ...sections.later];
    assert.equal(
      all.some((item) => item.status === "DONE"),
      false
    );
  });

  it("日時つきの期日も、その日の0時で比べる", () => {
    const sections = sortOpenTasks([task("evening", "2026-12-17T20:00:00")], now);
    assert.deepEqual(ids(sections.today), ["evening"]);
  });

  it("年をまたいでも明日を数えられる", () => {
    const sections = sortOpenTasks(
      [task("new-year", "2027-01-01"), task("eve", "2026-12-31")],
      new Date(2026, 11, 31)
    );
    assert.deepEqual(ids(sections.today), ["eve"]);
    assert.deepEqual(ids(sections.tomorrow), ["new-year"]);
  });

  it("壊れた期日は期日なしとして扱う", () => {
    const sections = sortOpenTasks([task("broken", "not-a-date")], now);
    assert.deepEqual(ids(sections.later), ["broken"]);
  });
});
