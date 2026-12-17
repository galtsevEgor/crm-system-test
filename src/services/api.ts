import axios from 'axios';
import { IComment, IDesigner, IProject, ITask } from '../types';
import { API_URLS, HAS_REMOTE_API } from './apiConst';
import { MOCK_COMMENTS, MOCK_DESIGNERS, MOCK_PROJECTS, MOCK_TASKS } from './mockData';

const PAGE_SIZE = 10;

function cloneDesigners(designers: IDesigner[]): IDesigner[] {
  return designers.map((designer) => ({
    ...designer,
    issues: designer.issues.map((issue) => ({ ...issue })),
  }));
}

function sortDesignersList(designers: IDesigner[], sortBy: string): IDesigner[] {
  const copy = cloneDesigners(designers);
  switch (sortBy) {
    case '-username':
      return copy.sort((a, b) => b.username.localeCompare(a.username));
    case 'email':
      return copy.sort((a, b) => a.email.localeCompare(b.email));
    case '-email':
      return copy.sort((a, b) => b.email.localeCompare(a.email));
    case 'username':
    default:
      return copy.sort((a, b) => a.username.localeCompare(b.username));
  }
}

export async function fetchProjectsData(): Promise<IProject[]> {
  if (HAS_REMOTE_API) {
    try {
      const response = await axios.get<IProject[]>(API_URLS.project);
      return response.data;
    } catch {
      // Fallback to offline synthetic fixtures when remote API is unavailable.
    }
  }
  return MOCK_PROJECTS.map((project) => ({ ...project }));
}

export async function fetchTasksData(): Promise<ITask[]> {
  if (HAS_REMOTE_API) {
    try {
      const response = await axios.get<ITask[]>(API_URLS.issue);
      return response.data;
    } catch {
      // Fallback to offline synthetic fixtures when remote API is unavailable.
    }
  }
  return MOCK_TASKS.map((task) => ({ ...task }));
}

export async function fetchCommentsData(query = ''): Promise<IComment[]> {
  if (HAS_REMOTE_API) {
    try {
      const response = await axios.get<IComment[]>(`${API_URLS.comment}${query}`);
      return response.data;
    } catch {
      // Fallback to offline synthetic fixtures when remote API is unavailable.
    }
  }
  const params = new URLSearchParams(query.startsWith('?') ? query.slice(1) : query);
  const ordering = params.get('ordering');
  const limitParam = Number(params.get('limit'));

  let comments = MOCK_COMMENTS.map((comment) => ({
    ...comment,
    designer: { ...comment.designer },
  }));

  if (ordering === '-date_created') {
    comments = comments.sort(
      (a, b) => new Date(b.date_created).getTime() - new Date(a.date_created).getTime()
    );
  }
  if (Number.isFinite(limitParam) && limitParam > 0) {
    comments = comments.slice(0, limitParam);
  }
  return comments;
}

export interface FetchDesignersParams {
  page?: number;
  sortBy?: string;
  limit?: number;
  query?: string;
}

export async function fetchDesignersData(
  paramsOrQuery: FetchDesignersParams | string = {}
): Promise<{ results: IDesigner[]; count: number }> {
  const normalized: FetchDesignersParams =
    typeof paramsOrQuery === 'string'
      ? { query: paramsOrQuery }
      : paramsOrQuery;

  const queryParams = new URLSearchParams(
    normalized.query
      ? normalized.query.startsWith('?')
        ? normalized.query.slice(1)
        : normalized.query
      : ''
  );

  const page = normalized.page ?? (Number(queryParams.get('page')) || 1);
  const sortBy = normalized.sortBy ?? (queryParams.get('ordering') || 'username');
  const limitFromQuery = Number(queryParams.get('limit'));
  const limit =
    normalized.limit ??
    (Number.isFinite(limitFromQuery) && limitFromQuery > 0 ? limitFromQuery : undefined);

  if (HAS_REMOTE_API) {
    try {
      const requestParams = new URLSearchParams();
      requestParams.append('page', String(page));
      requestParams.append('ordering', sortBy);
      if (limit !== undefined) {
        requestParams.append('limit', String(limit));
      }
      const response = await axios.get<{ results: IDesigner[]; count: number }>(
        `${API_URLS.designer}?${requestParams.toString()}`
      );
      return response.data;
    } catch {
      // Fallback to offline synthetic fixtures when remote API is unavailable.
    }
  }

  const sorted = sortDesignersList(MOCK_DESIGNERS, sortBy);
  if (limit !== undefined) {
    return {
      results: sorted.slice(0, limit),
      count: sorted.length,
    };
  }

  const safePage = Math.max(1, page);
  const start = (safePage - 1) * PAGE_SIZE;
  return {
    results: sorted.slice(start, start + PAGE_SIZE),
    count: sorted.length,
  };
}
