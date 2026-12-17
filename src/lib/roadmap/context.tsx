"use client";

import { createContext, type ReactNode, useCallback, useContext, useMemo, useState } from "react";
import {
  type LifeStage,
  type PreviewOwner,
  type RoadmapStageId,
  resolveCurrentStage
} from "@/lib/roadmap/catalog";

export type RoadmapAssignee = "パパ" | "ママ" | "未定";

export type RoadmapProfile = {
  initialized: boolean;
  lifeStage: LifeStage;
  currentStageId: RoadmapStageId;
  isDualIncome: boolean;
  municipality: string;
};

export type RoadmapTask = {
  id: string;
  stageId: RoadmapStageId;
  title: string;
  dueDate: string | null;
  assignee: RoadmapAssignee;
  status: "TODO" | "DONE";
  notes: string;
  createdAt: string;
};

export type NewRoadmapTaskInput = {
  stageId: RoadmapStageId;
  title: string;
  dueDate?: string | null;
  assignee?: RoadmapAssignee;
  status?: "TODO" | "DONE";
  notes?: string;
};

type RoadmapContextValue = {
  profile: RoadmapProfile;
  tasks: RoadmapTask[];
  previewAssignments: Partial<Record<RoadmapStageId, Record<string, PreviewOwner>>>;
  saveInitialSetup: (input: {
    lifeStage: LifeStage;
    explicitChildStage?: RoadmapStageId;
    isDualIncome: boolean;
    municipality: string;
  }) => void;
  setCurrentStageId: (stageId: RoadmapStageId) => void;
  addTasks: (items: NewRoadmapTaskInput[]) => RoadmapTask[];
  toggleTaskStatus: (taskId: string) => void;
  updateTaskAssignee: (taskId: string, assignee: RoadmapAssignee) => void;
  updateTaskStage: (taskId: string, stageId: RoadmapStageId) => void;
  setPreviewOwner: (stageId: RoadmapStageId, itemId: string, owner: PreviewOwner) => void;
  resetAll: () => void;
};

const DEFAULT_PROFILE: RoadmapProfile = {
  initialized: false,
  lifeStage: "pregnant",
  currentStageId: "pregnancy",
  isDualIncome: true,
  municipality: ""
};

const RoadmapContext = createContext<RoadmapContextValue | null>(null);

function makeTaskId() {
  return `rm_task_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`;
}

export function RoadmapProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<RoadmapProfile>(DEFAULT_PROFILE);
  const [tasks, setTasks] = useState<RoadmapTask[]>([]);
  const [previewAssignments, setPreviewAssignments] = useState<
    Partial<Record<RoadmapStageId, Record<string, PreviewOwner>>>
  >({});

  const saveInitialSetup = useCallback(
    (input: {
      lifeStage: LifeStage;
      explicitChildStage?: RoadmapStageId;
      isDualIncome: boolean;
      municipality: string;
    }) => {
      const currentStageId = resolveCurrentStage(input.lifeStage, input.explicitChildStage);
      setProfile({
        initialized: true,
        lifeStage: input.lifeStage,
        currentStageId,
        isDualIncome: input.isDualIncome,
        municipality: input.municipality.trim() || "川崎市"
      });
    },
    []
  );

  const setCurrentStageId = useCallback((stageId: RoadmapStageId) => {
    setProfile((prev) => ({
      ...prev,
      currentStageId: stageId
    }));
  }, []);

  const addTasks = useCallback((items: NewRoadmapTaskInput[]): RoadmapTask[] => {
    const now = new Date().toISOString();
    const created: RoadmapTask[] = items.map((item) => ({
      id: makeTaskId(),
      stageId: item.stageId,
      title: item.title.trim(),
      dueDate: item.dueDate ?? null,
      assignee: item.assignee ?? "未定",
      status: item.status ?? "TODO",
      notes: item.notes ?? "",
      createdAt: now
    }));
    setTasks((prev) => [...created, ...prev]);
    return created;
  }, []);

  const toggleTaskStatus = useCallback((taskId: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task, status: task.status === "DONE" ? "TODO" : "DONE" } : task
      )
    );
  }, []);

  const updateTaskAssignee = useCallback((taskId: string, assignee: RoadmapAssignee) => {
    setTasks((prev) => prev.map((task) => (task.id === taskId ? { ...task, assignee } : task)));
  }, []);

  const updateTaskStage = useCallback((taskId: string, stageId: RoadmapStageId) => {
    setTasks((prev) => prev.map((task) => (task.id === taskId ? { ...task, stageId } : task)));
  }, []);

  const setPreviewOwner = useCallback(
    (stageId: RoadmapStageId, itemId: string, owner: PreviewOwner) => {
      setPreviewAssignments((prev) => ({
        ...prev,
        [stageId]: {
          ...(prev[stageId] || {}),
          [itemId]: owner
        }
      }));
    },
    []
  );

  const resetAll = useCallback(() => {
    setProfile(DEFAULT_PROFILE);
    setTasks([]);
    setPreviewAssignments({});
  }, []);

  const value = useMemo<RoadmapContextValue>(
    () => ({
      profile,
      tasks,
      previewAssignments,
      saveInitialSetup,
      setCurrentStageId,
      addTasks,
      toggleTaskStatus,
      updateTaskAssignee,
      updateTaskStage,
      setPreviewOwner,
      resetAll
    }),
    [
      profile,
      tasks,
      previewAssignments,
      saveInitialSetup,
      setCurrentStageId,
      addTasks,
      toggleTaskStatus,
      updateTaskAssignee,
      updateTaskStage,
      setPreviewOwner,
      resetAll
    ]
  );

  return <RoadmapContext.Provider value={value}>{children}</RoadmapContext.Provider>;
}

export function useRoadmap() {
  const ctx = useContext(RoadmapContext);
  if (!ctx) {
    throw new Error("useRoadmap must be used within RoadmapProvider");
  }
  return ctx;
}
