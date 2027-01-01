import type { Course } from '../types';
import type { Category } from '../types/domain';
import type { Page } from './client';

const BACKEND_INTERNAL_URL =
  process.env.BACKEND_INTERNAL_URL?.replace(/\/+$/, '') ||
  'http://127.0.0.1:3000';

type Envelope<T> = {
  data: T;
  meta?: { total?: number; page?: number; limit?: number; totalPages?: number };
};

export async function fetchPublicCoursesServer(params: {
  page?: number;
  limit?: number;
  search?: string;
  category_id?: string;
} = {}): Promise<Page<Course>> {
  const sp = new URLSearchParams();
  sp.set('page', String(params.page ?? 1));
  sp.set('limit', String(params.limit ?? 10));
  if (params.search?.trim()) sp.set('search', params.search.trim());
  if (params.category_id) sp.set('category_id', params.category_id);

  try {
    const res = await fetch(`${BACKEND_INTERNAL_URL}/api/courses?${sp.toString()}`, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      return { items: [], total: 0, page: 1, limit: 10, totalPages: 1 };
    }
    const json = (await res.json()) as Envelope<Course[]>;
    const items = Array.isArray(json.data) ? json.data : [];
    const limit = json.meta?.limit ?? params.limit ?? 10;
    const total = json.meta?.total ?? items.length;
    return {
      items,
      total,
      page: json.meta?.page ?? params.page ?? 1,
      limit,
      totalPages: json.meta?.totalPages ?? Math.max(1, Math.ceil(total / limit)),
    };
  } catch {
    return { items: [], total: 0, page: 1, limit: 10, totalPages: 1 };
  }
}

export async function fetchPublicCategoriesServer(): Promise<Category[]> {
  try {
    const res = await fetch(`${BACKEND_INTERNAL_URL}/api/categories?page=1&limit=100`, {
      next: { revalidate: 60 },
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return [];
    const json = (await res.json()) as Envelope<Category[]>;
    return Array.isArray(json.data) ? json.data : [];
  } catch {
    return [];
  }
}

export async function fetchPublicCourseServer(id: string): Promise<Course | null> {
  try {
    const res = await fetch(`${BACKEND_INTERNAL_URL}/api/courses/${encodeURIComponent(id)}`, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as Envelope<Course>;
    return json.data ?? null;
  } catch {
    return null;
  }
}
