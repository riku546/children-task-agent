"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { PageShell } from "@/components/PageShell";
import { HomeSectionsSkeleton, Skeleton } from "@/components/Skeleton";
import { TaskList } from "@/components/TaskList";
import { fetchJsonWithCache, getCachedData, invalidateCache } from "@/lib/client-cache";
import { sortOpenTasks } from "@/lib/task-sections";
import type { GroupRecord, TaskRecord } from "@/lib/types";

const OVERDUE_LIMIT = 4;
const TODAY_LIMIT = 4;
const UPCOMING_LIMIT = 4;
const DONE_LIMIT = 3;

type SectionId = "overdue" | "today" | "upcoming" | "done";

function TaskIndexContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const cachedTasks = getCachedData<{ tasks: TaskRecord[] }>("/api/tasks");
  const cachedMe = getCachedData<{ user?: { id: string; name: string }; groups?: GroupRecord[] }>(
    "/api/me"
  );

  const [tasks, setTasks] = useState<TaskRecord[]>(cachedTasks?.tasks || []);
  const [currentUser, setCurrentUser] = useState<{ id: string; name: string } | null>(
    cachedMe?.user || null
  );
  const [groups, setGroups] = useState<GroupRecord[]>(cachedMe?.groups || []);
  const [loading, setLoading] = useState(!cachedTasks);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Record<SectionId, boolean>>({
    overdue: false,
    today: false,
    upcoming: false,
    done: false
  });

  const myMemberIds = useMemo(() => {
    if (!currentUser) return [];
    return groups.flatMap((group) =>
      group.members.filter((member) => member.userId === currentUser.id).map((member) => member.id)
    );
  }, [groups, currentUser]);

  useEffect(() => {
    if (searchParams.get("view") === "assignee") {
      router.replace("/team");
    }
  }, [searchParams, router]);

  async function load(force = false) {
    if (!force) {
      const t = getCachedData<{ tasks: TaskRecord[] }>("/api/tasks");
      const me = getCachedData<{ user?: { id: string; name: string }; groups?: GroupRecord[] }>(
        "/api/me"
      );
      if (t && me) {
        setTasks(t.tasks || []);
        setCurrentUser(me.user || null);
        setGroups(me.groups || []);
        setLoading(false);
        return;
      }
    }

    setLoading(true);
    try {
      const [tasksData, meData] = await Promise.all([
        fetchJsonWithCache<{ tasks: TaskRecord[] }>("/api/tasks", { force }),
        fetchJsonWithCache<{ user?: { id: string; name: string }; groups?: GroupRecord[] }>(
          "/api/me",
          { force }
        )
      ]);
      setTasks(tasksData.tasks || []);
      setCurrentUser(meData.user || null);
      setGroups(meData.groups || []);
    } catch (e) {
      console.error("Failed to load dashboard data", e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function assignToMe(taskId: string) {
    if (!currentUser) return;
    setActionLoadingId(taskId);
    try {
      const targetGroup = groups[0];
      const member = targetGroup?.members.find((m) => m.userId === currentUser.id);
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assigneeMemberId: member?.id || null,
          assigneeName: currentUser.name
        })
      });
      if (res.ok) {
        invalidateCache("/api/tasks");
        setTasks((prev) =>
          prev.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  assigneeMemberId: member?.id || null,
                  assigneeName: currentUser.name
                }
              : t
          )
        );
      }
    } catch (err) {
      console.error("Failed to assign to me", err);
    } finally {
      setActionLoadingId(null);
    }
  }

  async function toggleStatus(task: TaskRecord) {
    setActionLoadingId(task.id);
    const newStatus = task.status === "DONE" ? "TODO" : "DONE";
    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        invalidateCache("/api/tasks");
        setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: newStatus } : t)));
      }
    } catch (err) {
      console.error("Failed to toggle task status", err);
    } finally {
      setActionLoadingId(null);
    }
  }

  const sections = useMemo(() => sortOpenTasks(tasks), [tasks]);
  const overdueTasks = sections.overdue;
  const todayTasks = sections.today;
  // 「今後」は明日以降と期日なし。期限切れは一番上の「期限切れ」に出す
  const upcomingTasks = useMemo(() => [...sections.tomorrow, ...sections.later], [sections]);
  const openTasks = useMemo(() => tasks.filter((task) => task.status !== "DONE"), [tasks]);
  const doneTasks = useMemo(() => tasks.filter((task) => task.status === "DONE"), [tasks]);

  function toggleSection(id: SectionId) {
    setExpanded((current) => ({ ...current, [id]: !current[id] }));
  }

  return (
    <PageShell>
      <PageHeader
        title="タスク"
        description="今日やることと、そのあとの予定を確認します"
        badge={
          loading && tasks.length === 0 ? (
            <Skeleton className="h-5 w-16" />
          ) : (
            <span className="rounded bg-zinc-100 px-2 py-0.5 font-mono text-xs font-semibold text-zinc-700">
              未完了 {openTasks.length}件
            </span>
          )
        }
        actions={
          <Link
            href="/team"
            className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-zinc-700 hover:text-zinc-950"
          >
            <span>分担</span>
            <ArrowUpRight size={14} />
          </Link>
        }
      />

      {loading && tasks.length === 0 ? (
        <HomeSectionsSkeleton />
      ) : (
        <div className="mt-6 space-y-6">
          {overdueTasks.length > 0 ? (
            <TaskSection
              id="overdue"
              title="期限切れ"
              alert
              tasks={overdueTasks}
              limit={OVERDUE_LIMIT}
              expanded={expanded.overdue}
              onToggle={toggleSection}
              emptyText=""
              currentUserId={currentUser?.id}
              myMemberIds={myMemberIds}
              onAssignToMe={assignToMe}
              onToggleStatus={toggleStatus}
              actionLoadingId={actionLoadingId}
            />
          ) : null}
          <TaskSection
            id="today"
            title="今日"
            tasks={todayTasks}
            limit={TODAY_LIMIT}
            expanded={expanded.today}
            onToggle={toggleSection}
            emptyText="今日のTODOはありません"
            currentUserId={currentUser?.id}
            myMemberIds={myMemberIds}
            onAssignToMe={assignToMe}
            onToggleStatus={toggleStatus}
            actionLoadingId={actionLoadingId}
          />
          <TaskSection
            id="upcoming"
            title="今後"
            tasks={upcomingTasks}
            limit={UPCOMING_LIMIT}
            expanded={expanded.upcoming}
            onToggle={toggleSection}
            emptyText="今後のTODOはありません"
            currentUserId={currentUser?.id}
            myMemberIds={myMemberIds}
            onAssignToMe={assignToMe}
            onToggleStatus={toggleStatus}
            actionLoadingId={actionLoadingId}
          />
          {doneTasks.length > 0 ? (
            <TaskSection
              id="done"
              title="完了済み"
              tasks={doneTasks}
              limit={DONE_LIMIT}
              expanded={expanded.done}
              onToggle={toggleSection}
              emptyText=""
              currentUserId={currentUser?.id}
              myMemberIds={myMemberIds}
              onAssignToMe={assignToMe}
              onToggleStatus={toggleStatus}
              actionLoadingId={actionLoadingId}
            />
          ) : null}
        </div>
      )}
    </PageShell>
  );
}

function TaskSection({
  id,
  title,
  alert = false,
  tasks,
  limit,
  expanded,
  onToggle,
  emptyText,
  currentUserId,
  myMemberIds,
  onAssignToMe,
  onToggleStatus,
  actionLoadingId
}: {
  id: SectionId;
  title: string;
  /** 期限切れなど、目立たせる区分 */
  alert?: boolean;
  tasks: TaskRecord[];
  limit: number;
  expanded: boolean;
  onToggle: (id: SectionId) => void;
  emptyText: string;
  currentUserId?: string | null;
  myMemberIds: string[];
  onAssignToMe: (taskId: string) => Promise<void> | void;
  onToggleStatus: (task: TaskRecord) => Promise<void> | void;
  actionLoadingId: string | null;
}) {
  const hiddenCount = Math.max(0, tasks.length - limit);
  const visibleTasks = expanded || hiddenCount === 0 ? tasks : tasks.slice(0, limit);

  return (
    <section>
      <div className="flex items-center justify-between border-b border-zinc-200 pb-2">
        <div className="flex items-baseline gap-2">
          <h2
            className={`text-lg font-bold leading-none ${alert ? "text-rose-700" : "text-zinc-500"}`}
          >
            {title}
          </h2>
          <span
            className={`font-mono text-xs font-semibold ${alert ? "text-rose-700" : "text-zinc-400"}`}
          >
            ({tasks.length})
          </span>
        </div>
      </div>
      <TaskList
        tasks={visibleTasks}
        emptyText={emptyText}
        currentUserId={currentUserId}
        myMemberIds={myMemberIds}
        onAssignToMe={onAssignToMe}
        onToggleStatus={onToggleStatus}
        actionLoadingId={actionLoadingId}
      />
      {hiddenCount > 0 ? (
        <button
          type="button"
          className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-zinc-700 underline-offset-2 hover:text-zinc-950 hover:underline"
          aria-expanded={expanded}
          onClick={() => onToggle(id)}
        >
          {expanded ? "閉じる" : `ほか ${hiddenCount}件`}
        </button>
      ) : null}
    </section>
  );
}

export default function TasksPage() {
  return (
    <Suspense
      fallback={
        <PageShell>
          <PageHeader title="タスク" description="今日やることと、そのあとの予定を確認します" />
          <HomeSectionsSkeleton />
        </PageShell>
      }
    >
      <TaskIndexContent />
    </Suspense>
  );
}
