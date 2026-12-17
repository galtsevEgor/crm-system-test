import { ITask } from '../types';
import { filterTasksInWindow } from './metrics';

export type TaskStatusFilter = 'All' | ITask['status'];

export const UNASSIGNED_DESIGNER_VALUE = '__unassigned__';
export const MIN_WEEKS = 1;
export const MAX_WEEKS = 52;

export interface TaskFilterState {
  weeks: number;
  status: TaskStatusFilter;
  project: string;
  designer: string;
  search: string;
}

export interface TaskSummaryStats {
  totalTasks: number;
  totalRevenue: number;
  totalExpenses: number;
  totalProfit: number;
}

export const DEFAULT_TASK_FILTERS: TaskFilterState = {
  weeks: 8,
  status: 'All',
  project: 'All',
  designer: 'All',
  search: '',
};

const VALID_STATUSES: ReadonlySet<TaskStatusFilter> = new Set([
  'All',
  'Done',
  'In Progress',
  'New',
]);

/**
 * Parses task analytics filters from URL search parameters with safe defaults.
 */
export function parseTaskFiltersFromSearchParams(
  searchParams: URLSearchParams
): TaskFilterState {
  const rawWeeks = searchParams.get('weeks');
  const parsedWeeks = rawWeeks && /^[0-9]+$/.test(rawWeeks) ? Number(rawWeeks) : Number.NaN;
  const weeks =
    Number.isFinite(parsedWeeks) && parsedWeeks >= MIN_WEEKS
      ? Math.min(MAX_WEEKS, parsedWeeks)
      : DEFAULT_TASK_FILTERS.weeks;

  const rawStatus = searchParams.get('status') as TaskStatusFilter | null;
  const status: TaskStatusFilter =
    rawStatus && VALID_STATUSES.has(rawStatus)
      ? rawStatus
      : DEFAULT_TASK_FILTERS.status;

  const rawProject = searchParams.get('project')?.trim() ?? '';
  const project = rawProject || DEFAULT_TASK_FILTERS.project;

  const rawDesigner = searchParams.get('designer')?.trim() ?? '';
  const designer = rawDesigner || DEFAULT_TASK_FILTERS.designer;

  const search = searchParams.get('search') ?? DEFAULT_TASK_FILTERS.search;

  return {
    weeks,
    status,
    project,
    designer,
    search,
  };
}

/**
 * Serializes non-default task filters into URL search parameters.
 */
export function serializeTaskFiltersToSearchParams(
  filters: TaskFilterState
): URLSearchParams {
  const params = new URLSearchParams();

  if (filters.weeks !== DEFAULT_TASK_FILTERS.weeks) {
    params.set('weeks', String(filters.weeks));
  }
  if (filters.status !== DEFAULT_TASK_FILTERS.status) {
    params.set('status', filters.status);
  }
  if (filters.project !== DEFAULT_TASK_FILTERS.project) {
    params.set('project', filters.project);
  }
  if (filters.designer !== DEFAULT_TASK_FILTERS.designer) {
    params.set('designer', filters.designer);
  }
  const trimmedSearch = filters.search.trim();
  if (trimmedSearch !== '') {
    params.set('search', trimmedSearch);
  }

  return params;
}

/**
 * Returns true when any filter differs from the default state.
 */
export function hasActiveTaskFilters(filters: TaskFilterState): boolean {
  return (
    filters.weeks !== DEFAULT_TASK_FILTERS.weeks ||
    filters.status !== DEFAULT_TASK_FILTERS.status ||
    filters.project !== DEFAULT_TASK_FILTERS.project ||
    filters.designer !== DEFAULT_TASK_FILTERS.designer ||
    filters.search.trim() !== DEFAULT_TASK_FILTERS.search
  );
}

/**
 * Calculates total payout expenses for a single task.
 */
export function getTaskExpenses(task: ITask): number {
  return (
    task.send_to_project_manager +
    task.send_to_account_manager +
    task.send_to_designer
  );
}

/**
 * Filters tasks by time window, status, project, designer, and search query,
 * sorted from newest to oldest by creation date.
 */
export function filterTasks(
  tasks: ITask[],
  filters: TaskFilterState,
  now: Date = new Date()
): ITask[] {
  const windowedTasks = filterTasksInWindow(tasks, filters.weeks, now);
  const query = filters.search.trim().toLowerCase();

  return windowedTasks
    .filter((task) => {
      if (filters.status !== 'All' && task.status !== filters.status) {
        return false;
      }
      if (filters.project !== 'All' && task.project !== filters.project) {
        return false;
      }
      if (filters.designer !== 'All') {
        if (filters.designer === UNASSIGNED_DESIGNER_VALUE) {
          if (task.designer !== null) {
            return false;
          }
        } else if (task.designer !== filters.designer) {
          return false;
        }
      }
      if (query !== '') {
        const haystack = [
          `#${task.id}`,
          task.summary,
          task.project,
          task.designer ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    })
    .sort(
      (a, b) =>
        new Date(b.date_created).getTime() - new Date(a.date_created).getTime()
    );
}

/**
 * Computes aggregate KPI totals for the filtered task list.
 */
export function calculateTaskSummaryStats(tasks: ITask[]): TaskSummaryStats {
  let totalRevenue = 0;
  let totalExpenses = 0;

  for (const task of tasks) {
    totalRevenue += task.received_from_client;
    totalExpenses += getTaskExpenses(task);
  }

  return {
    totalTasks: tasks.length,
    totalRevenue,
    totalExpenses,
    totalProfit: totalRevenue - totalExpenses,
  };
}

/**
 * Returns sorted unique project names present in the task dataset.
 */
export function getUniqueProjects(tasks: ITask[]): string[] {
  return Array.from(new Set(tasks.map((task) => task.project))).sort((a, b) =>
    a.localeCompare(b)
  );
}

/**
 * Returns sorted unique designer usernames and whether any task is unassigned.
 */
export function getUniqueDesigners(tasks: ITask[]): {
  designers: string[];
  hasUnassigned: boolean;
} {
  const designerSet = new Set<string>();
  let hasUnassigned = false;

  for (const task of tasks) {
    if (task.designer) {
      designerSet.add(task.designer);
    } else {
      hasUnassigned = true;
    }
  }

  return {
    designers: Array.from(designerSet).sort((a, b) => a.localeCompare(b)),
    hasUnassigned,
  };
}
