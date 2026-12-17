import { describe, expect, it } from 'vitest';
import { IDesignIssue, ITask } from '../types';
import {
  calculateMedianTime,
  calculateStatusCounts,
  calculateTaskTime,
  calculateWeeklyFinancials,
  filterTasksInWindow,
} from './metrics';

function makeIssue(id: number, startIso: string | null, endIso: string | null): IDesignIssue {
  return {
    id,
    key: `CRM-${id}`,
    date_created: '2026-12-01T10:00:00Z',
    date_started_by_designer: startIso,
    date_finished_by_designer: endIso,
    status: endIso ? 'Done' : 'In Progress',
  };
}

function makeTask(
  id: number,
  dateCreated: string,
  status: ITask['status'],
  received: number,
  pm = 100,
  am = 50,
  designer = 250
): ITask {
  return {
    id,
    status,
    designer: 'anna_k',
    project: 'CRM',
    date_created: dateCreated,
    summary: `Synthetic task ${id}`,
    received_from_client: received,
    send_to_project_manager: pm,
    send_to_account_manager: am,
    send_to_designer: designer,
    date_updated: dateCreated,
    date_started_by_designer: dateCreated,
    date_finished_by_designer: status === 'Done' ? dateCreated : null,
    date_finished: status === 'Done' ? dateCreated : null,
  };
}

describe('metrics utilities', () => {
  it('calculates task duration in hours and guards missing dates', () => {
    expect(calculateTaskTime(makeIssue(1, '2026-12-10T08:00:00Z', '2026-12-10T11:30:00Z'))).toBeCloseTo(3.5);
    expect(calculateTaskTime(makeIssue(2, null, null))).toBe(0);
  });

  it('computes median duration for empty, odd, and even issue lists', () => {
    expect(calculateMedianTime([])).toBe(0);

    const oddIssues = [
      makeIssue(1, '2026-12-10T00:00:00Z', '2026-12-10T08:00:00Z'),
      makeIssue(2, '2026-12-10T00:00:00Z', '2026-12-10T02:00:00Z'),
      makeIssue(3, '2026-12-10T00:00:00Z', '2026-12-10T05:00:00Z'),
    ];
    expect(calculateMedianTime(oddIssues)).toBeCloseTo(5);

    const evenIssues = [
      ...oddIssues,
      makeIssue(4, '2026-12-10T00:00:00Z', '2026-12-10T07:00:00Z'),
    ];
    expect(calculateMedianTime(evenIssues)).toBeCloseTo(6);
  });

  it('aggregates weekly revenue, expenses, profit and respects window boundaries', () => {
    const now = new Date('2026-12-17T12:00:00');
    const tasks: ITask[] = [
      makeTask(1, '2026-12-15T10:00:00', 'Done', 1200, 100, 100, 400),
      makeTask(2, '2026-12-08T10:00:00', 'In Progress', 800, 50, 50, 200),
      makeTask(3, '2026-10-01T10:00:00', 'New', 5000, 500, 500, 1000),
    ];

    const windowed = filterTasksInWindow(tasks, 2, now);
    expect(windowed.map((t) => t.id)).toEqual([2, 1]);

    const weekly = calculateWeeklyFinancials(tasks, 2, (w) => `Week ${w}`, now);
    expect(weekly).toHaveLength(2);
    expect(weekly[0]).toMatchObject({ revenue: 800, expenses: 300, profit: 500 });
    expect(weekly[1]).toMatchObject({ revenue: 1200, expenses: 600, profit: 600 });
    expect(calculateWeeklyFinancials(tasks, 0, (w) => `Week ${w}`, now)).toEqual([]);
  });

  it('counts task statuses accurately', () => {
    const tasks: ITask[] = [
      makeTask(1, '2026-12-15T10:00:00', 'Done', 100),
      makeTask(2, '2026-12-15T11:00:00', 'Done', 100),
      makeTask(3, '2026-12-15T12:00:00', 'In Progress', 100),
      makeTask(4, '2026-12-15T13:00:00', 'New', 100),
    ];
    expect(calculateStatusCounts(tasks)).toEqual([
      { status: 'Done', count: 2 },
      { status: 'In Progress', count: 1 },
      { status: 'New', count: 1 },
    ]);
  });
});
