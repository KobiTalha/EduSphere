import { api } from '../lib/axios';

export type Page<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

type Envelope<T> = {
  data: T;
  meta?: { total?: number; page?: number; limit?: number; totalPages?: number };
};

export async function read<T>(path: string, params?: object): Promise<T> {
  const response = await api.get<Envelope<T>>(path, { params });
  return response.data.data;
}

export async function page<T>(
  path: string,
  params: { page?: number; limit?: number; [key: string]: unknown } = {},
): Promise<Page<T>> {
  const response = await api.get<
    | Envelope<T[]>
    | Envelope<{
        students: T[];
        total_students: number;
        pagination: { page: number; limit: number; totalPages: number };
      }>
  >(path, { params });
  const { data, meta } = response.data;
  if (Array.isArray(data)) {
    const limit = meta?.limit ?? params.limit ?? (data.length || 10);
    const total = meta?.total ?? data.length;
    return {
      items: data,
      total,
      page: meta?.page ?? params.page ?? 1,
      limit,
      totalPages: meta?.totalPages ?? Math.ceil(total / limit),
    };
  }
  return {
    items: data.students,
    total: data.total_students,
    ...data.pagination,
  };
}

export async function write<T>(
  method: 'post' | 'patch' | 'delete',
  path: string,
  body?: object,
): Promise<T> {
  const response = await api.request<Envelope<T>>({
    method,
    url: path,
    data: body,
  });
  return response.data.data;
}

export async function all<T>(path: string): Promise<T[]> {
  const first = await page<T>(path, { page: 1, limit: 100 });
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, first.totalPages - 1) }, (_, i) =>
      page<T>(path, { page: i + 2, limit: 100 }),
    ),
  );
  return [...first.items, ...rest.flatMap((p) => p.items)];
}
