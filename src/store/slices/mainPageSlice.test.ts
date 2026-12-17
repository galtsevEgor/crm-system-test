import { describe, expect, it } from 'vitest';
import mainPageReducer, {
  MainPageState,
  sortByMedianTime,
  sortByTotalTasksCompleted,
} from './mainPageSlice';
import { IDesigner } from '../../types';

function makeDesigner(
  id: number,
  username: string,
  medianTime?: number,
  totalTasksCompleted?: number
): IDesigner {
  return {
    id,
    username,
    avatar: '',
    email: `${username}@example.com`,
    issues: [],
    medianTime,
    totalTasksCompleted,
  };
}

describe('mainPageSlice sorting reducers', () => {
  it('sorts designers by medianTime ascending and pushes undefined to the end', () => {
    const initial: MainPageState = {
      topDesigners: [
        makeDesigner(1, 'slow', 12, 4),
        makeDesigner(2, 'missing', undefined, 9),
        makeDesigner(3, 'fast', 2.5, 6),
      ],
      status: 'succeeded',
      error: null,
      sortBy: 'totalTasksCompleted',
    };

    const next = mainPageReducer(initial, sortByMedianTime());
    expect(next.sortBy).toBe('medianTime');
    expect(next.topDesigners.map((d) => d.username)).toEqual(['fast', 'slow', 'missing']);
  });

  it('sorts designers by totalTasksCompleted descending and treats undefined as zero', () => {
    const initial: MainPageState = {
      topDesigners: [
        makeDesigner(1, 'low', 3, 2),
        makeDesigner(2, 'missing', 1, undefined),
        makeDesigner(3, 'high', 5, 11),
      ],
      status: 'succeeded',
      error: null,
      sortBy: 'medianTime',
    };

    const next = mainPageReducer(initial, sortByTotalTasksCompleted());
    expect(next.sortBy).toBe('totalTasksCompleted');
    expect(next.topDesigners.map((d) => d.username)).toEqual(['high', 'low', 'missing']);
  });
});
