import { addWeeks, getISOWeek, startOfWeek, subWeeks } from 'date-fns';
import { IDesignIssue, ITask } from '../types';

export interface WeeklyFinancialPoint {
  week: string;
  revenue: number;
  expenses: number;
  profit: number;
}

export interface TaskStatusCount {
  status: string;
  count: number;
}

export function calculateTaskTime(issue: IDesignIssue): number {
  if (!issue.date_started_by_designer || !issue.date_finished_by_designer) {
    return 0;
  }
  const startDate = new Date(issue.date_started_by_designer);
  const endDate = new Date(issue.date_finished_by_designer);
  const timeDiff = endDate.getTime() - startDate.getTime();
  if (Number.isNaN(timeDiff)) {
    return 0;
  }
  return Math.abs(timeDiff / (1000 * 60 * 60));
}

export function calculateMedianTime(issues: IDesignIssue[]): number {
  const sortedTimes = issues.map(calculateTaskTime).sort((a, b) => a - b);
  const length = sortedTimes.length;
  if (length === 0) {
    return 0;
  }
  const mid = Math.floor(length / 2);
  if (length % 2 === 0) {
    return (sortedTimes[mid - 1] + sortedTimes[mid]) / 2;
  }
  return sortedTimes[mid];
}

export function filterTasksInWindow(
  tasks: ITask[],
  weeks: number,
  now: Date = new Date()
): ITask[] {
  if (weeks <= 0) {
    return [];
  }
  const startDate = subWeeks(now, weeks - 1);
  const data: ITask[] = [];

  for (let i = 0; i < weeks; i++) {
    const weekStart = addWeeks(startOfWeek(startDate), i);
    const weekEnd = addWeeks(weekStart, 1);

    const tasksInWeek = tasks.filter((task) => {
      const taskDate = new Date(task.date_created);
      return taskDate >= weekStart && taskDate < weekEnd;
    });

    data.push(...tasksInWeek);
  }

  return data;
}

export function calculateWeeklyFinancials(
  tasks: ITask[],
  weeks: number,
  formatWeekLabel: (isoWeek: number) => string,
  now: Date = new Date()
): WeeklyFinancialPoint[] {
  if (weeks <= 0) {
    return [];
  }
  const startDate = subWeeks(now, weeks - 1);
  const data: WeeklyFinancialPoint[] = [];

  for (let i = 0; i < weeks; i++) {
    const weekStart = addWeeks(startOfWeek(startDate), i);
    const weekEnd = addWeeks(weekStart, 1);

    const tasksInWeek = tasks.filter((task) => {
      const taskDate = new Date(task.date_created);
      return taskDate >= weekStart && taskDate < weekEnd;
    });

    const revenue = tasksInWeek.reduce((sum, task) => sum + task.received_from_client, 0);
    const expenses = tasksInWeek.reduce(
      (sum, task) =>
        sum +
        task.send_to_project_manager +
        task.send_to_account_manager +
        task.send_to_designer,
      0
    );

    data.push({
      week: formatWeekLabel(getISOWeek(weekStart)),
      revenue,
      expenses,
      profit: revenue - expenses,
    });
  }

  return data;
}

export function calculateStatusCounts(tasks: ITask[]): TaskStatusCount[] {
  const statusCounts: Record<string, number> = {};

  for (const task of tasks) {
    statusCounts[task.status] = (statusCounts[task.status] ?? 0) + 1;
  }

  return Object.keys(statusCounts).map((status) => ({
    status,
    count: statusCounts[status],
  }));
}
