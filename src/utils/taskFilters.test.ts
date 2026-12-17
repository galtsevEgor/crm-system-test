import { describe, expect, it } from 'vitest';
import { ITask } from '../types';
import {
  calculateTaskSummaryStats,
  DEFAULT_TASK_FILTERS,
  filterTasks,
  hasActiveTaskFilters,
  parseTaskFiltersFromSearchParams,
  serializeTaskFiltersToSearchParams,
  UNASSIGNED_DESIGNER_VALUE,
} from './taskFilters';

function makeTask(overrides: Partial<ITask> & { id: number }): ITask {
  return {
    status: 'Done',
    designer: 'anna_k',
    project: 'CRM Portal Refresh',
    date_created: '2026-12-15T10:00:00Z',
    summary: `Task summary #${overrides.id}`,
    received_from_client: 1000,
    send_to_project_manager: 100,
    send_to_account_manager: 100,
    send_to_designer: 300,
    date_updated: '2026-12-15T12:00:00Z',
    date_started_by_designer: '2026-12-15T10:30:00Z',
    date_finished_by_designer: '2026-12-15T12:00:00Z',
    date_finished: '2026-12-15T12:00:00Z',
    ...overrides,
  };
}

describe('taskFilters utilities', () => {
  it('parses valid URL params and falls back safely on invalid values', () => {
    const valid = parseTaskFiltersFromSearchParams(
      new URLSearchParams(
        'weeks=12&status=In+Progress&project=ERP+Warehouse+Suite&designer=dmitry_s&search=sprint'
      )
    );
    expect(valid).toEqual({
      weeks: 12,
      status: 'In Progress',
      project: 'ERP Warehouse Suite',
      designer: 'dmitry_s',
      search: 'sprint',
    });

    const invalid = parseTaskFiltersFromSearchParams(
      new URLSearchParams('weeks=-5&status=Unknown&project=&designer=')
    );
    expect(invalid).toEqual(DEFAULT_TASK_FILTERS);

    expect(
      parseTaskFiltersFromSearchParams(new URLSearchParams('weeks=2oops')).weeks
    ).toBe(DEFAULT_TASK_FILTERS.weeks);

    const clamped = parseTaskFiltersFromSearchParams(
      new URLSearchParams('weeks=999')
    );
    expect(clamped.weeks).toBe(52);
  });

  it('serializes only non-default filters and round-trips through URLSearchParams', () => {
    expect(
      serializeTaskFiltersToSearchParams(DEFAULT_TASK_FILTERS).toString()
    ).toBe('');
    expect(hasActiveTaskFilters(DEFAULT_TASK_FILTERS)).toBe(false);

    const custom = {
      weeks: 4,
      status: 'Done' as const,
      project: 'CRM Portal Refresh',
      designer: UNASSIGNED_DESIGNER_VALUE,
      search: '  layout  ',
    };
    const serialized = serializeTaskFiltersToSearchParams(custom);
    expect(serialized.get('weeks')).toBe('4');
    expect(serialized.get('status')).toBe('Done');
    expect(serialized.get('project')).toBe('CRM Portal Refresh');
    expect(serialized.get('designer')).toBe(UNASSIGNED_DESIGNER_VALUE);
    expect(serialized.get('search')).toBe('layout');

    expect(parseTaskFiltersFromSearchParams(serialized)).toEqual({
      ...custom,
      search: 'layout',
    });
    expect(hasActiveTaskFilters(custom)).toBe(true);
  });

  it('filters tasks consistently by window, status, project, designer, and search', () => {
    const now = new Date('2026-12-17T12:00:00Z');
    const tasks: ITask[] = [
      makeTask({
        id: 1,
        status: 'Done',
        project: 'CRM Portal Refresh',
        designer: 'anna_k',
        summary: 'Header redesign',
        date_created: '2026-12-14T10:00:00Z',
      }),
      makeTask({
        id: 2,
        status: 'In Progress',
        project: 'ERP Warehouse Suite',
        designer: 'dmitry_s',
        summary: 'Warehouse grid',
        date_created: '2026-12-16T10:00:00Z',
      }),
      makeTask({
        id: 3,
        status: 'New',
        project: 'CRM Portal Refresh',
        designer: null,
        summary: 'Mobile filter drawer',
        date_created: '2026-12-15T10:00:00Z',
      }),
      makeTask({
        id: 4,
        status: 'Done',
        project: 'CRM Portal Refresh',
        designer: 'anna_k',
        summary: 'Old archived task',
        date_created: '2026-08-01T10:00:00Z',
      }),
    ];

    expect(
      filterTasks(tasks, DEFAULT_TASK_FILTERS, now).map((t) => t.id)
    ).toEqual([2, 3, 1]);

    expect(
      filterTasks(
        tasks,
        { ...DEFAULT_TASK_FILTERS, status: 'Done', project: 'CRM Portal Refresh' },
        now
      ).map((t) => t.id)
    ).toEqual([1]);

    expect(
      filterTasks(
        tasks,
        { ...DEFAULT_TASK_FILTERS, designer: UNASSIGNED_DESIGNER_VALUE },
        now
      ).map((t) => t.id)
    ).toEqual([3]);

    expect(
      filterTasks(
        tasks,
        { ...DEFAULT_TASK_FILTERS, search: 'warehouse' },
        now
      ).map((t) => t.id)
    ).toEqual([2]);

    expect(
      filterTasks(
        tasks,
        { ...DEFAULT_TASK_FILTERS, search: 'nonexistent-query' },
        now
      )
    ).toEqual([]);
  });

  it('computes aggregate revenue, expenses, and profit for filtered tasks', () => {
    const tasks: ITask[] = [
      makeTask({
        id: 1,
        received_from_client: 1500,
        send_to_project_manager: 150,
        send_to_account_manager: 100,
        send_to_designer: 450,
      }),
      makeTask({
        id: 2,
        received_from_client: 900,
        send_to_project_manager: 90,
        send_to_account_manager: 60,
        send_to_designer: 250,
      }),
    ];

    expect(calculateTaskSummaryStats(tasks)).toEqual({
      totalTasks: 2,
      totalRevenue: 2400,
      totalExpenses: 1100,
      totalProfit: 1300,
    });
    expect(calculateTaskSummaryStats([])).toEqual({
      totalTasks: 0,
      totalRevenue: 0,
      totalExpenses: 0,
      totalProfit: 0,
    });
  });
});
