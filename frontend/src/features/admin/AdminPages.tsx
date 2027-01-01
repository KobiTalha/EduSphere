'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { all, page, read } from '../../api/client';
import {
  DetailValues,
  ResourcePage,
} from '../../components/common/ResourcePage';
import type { ResourceConfig } from '../../components/common/ResourcePage';
import {
  dateText,
  EmptyState,
  ErrorMessage,
  Loading,
  Pagination,
  SearchBar,
} from '../../components/common/WorkspaceUI';
import type { Field } from '../../components/common/WorkspaceUI';
import { useDebounce } from '../../hooks/useDebounce';
import {
  assignTaSchema,
  categorySchema,
  createInstructorSchema,
  updateInstructorSchema,
  updateUserRoleSchema,
} from '../../lib/schemas';
import type { Row } from '../../types/domain';

const DynamicModal = dynamic(
  () => import('../../components/common/WorkspaceUI').then((m) => m.Modal),
  { ssr: false },
);

const nameFields: Field[] = [
  { name: 'full_name', label: 'Full name', required: true, min: 2, max: 120 },
  { name: 'email', label: 'Email', type: 'email', required: true, max: 254 },
];

const userColumns = [
  { key: 'full_name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'role', label: 'Role', format: 'badge' as const },
  { key: 'is_active', label: 'Status', format: 'badge' as const },
];

const statusAction = (path: string) => ({
  label: 'Change status',
  labelFor: (r: Row) =>
    `${r.is_active ? 'Deactivate' : 'Activate'} ${r.full_name}`,
  method: 'patch' as const,
  path: (r: Row) => `${path}/${r.id}/status`,
  confirm: true,
  body: (r: Row) => ({ is_active: !r.is_active }),
});

export function InstructorsPage() {
  const path = '/admin/instructors';
  const config: ResourceConfig = {
    title: 'Instructors',
    description: 'Manage instructor accounts and course statistics.',
    path,
    columns: userColumns.filter((c) => c.key !== 'role'),
    detailPath: (r) => `${path}/${r.id}`,
    create: {
      schema: createInstructorSchema,
      fields: [
        ...nameFields,
        {
          name: 'password',
          label: 'Initial password',
          type: 'password',
          required: true,
          min: 8,
          max: 72,
        },
      ],
    },
    actions: [
      {
        label: 'Edit instructor',
        method: 'patch',
        path: (r) => `${path}/${r.id}`,
        fields: nameFields,
        schema: updateInstructorSchema,
      },
      statusAction(path),
    ],
  };
  return <ResourcePage config={config} />;
}

export function UsersPage() {
  const path = '/users';
  return (
    <ResourcePage
      config={{
        title: 'Users',
        description: 'Review accounts and manage roles and access.',
        path,
        columns: userColumns,
        detailPath: (r) => `${path}/${r.id}`,
        filters: [
          {
            key: 'role',
            label: 'roles',
            values: ['ADMIN', 'INSTRUCTOR', 'TA', 'STUDENT'],
          },
        ],
        actions: [
          {
            label: 'Change role',
            method: 'patch',
            path: (r) => `${path}/${r.id}/role`,
            schema: updateUserRoleSchema,
            fields: [
              {
                name: 'role',
                label: 'Role',
                type: 'select',
                required: true,
                options: ['ADMIN', 'INSTRUCTOR', 'TA', 'STUDENT'].map(
                  (value) => ({ value, label: value }),
                ),
              },
            ],
          },
          statusAction(path),
        ],
      }}
    />
  );
}

export function CategoriesPage() {
  const path = '/categories';
  const fields: Field[] = [
    { name: 'name', label: 'Name', required: true, max: 100 },
    { name: 'description', label: 'Description', type: 'textarea', max: 1000 },
  ];
  return (
    <ResourcePage
      config={{
        title: 'Categories',
        description: 'Organize the course catalogue.',
        path,
        columns: [
          { key: 'name', label: 'Name' },
          { key: 'description', label: 'Description' },
        ],
        detailPath: (r) => `${path}/${r.id}`,
        create: { fields, schema: categorySchema },
        actions: [
          {
            label: 'Edit category',
            method: 'patch',
            path: (r) => `${path}/${r.id}`,
            fields,
            schema: categorySchema,
          },
          {
            label: 'Delete category',
            method: 'delete',
            path: (r) => `${path}/${r.id}`,
            confirm: true,
            danger: true,
          },
        ],
      }}
    />
  );
}

export function TaAssignmentsPage() {
  const options = useQuery({
    queryKey: ['assignment-options'],
    queryFn: async () => {
      const [users, courses] = await Promise.all([
        all<Row>('/users'),
        all<Row>('/courses'),
      ]);
      return {
        users: users.filter((u) => u.role === 'TA' && u.is_active),
        courses,
      };
    },
  });
  const path = '/admin/teaching-assistant-assignments';
  const fields: Field[] = [
    {
      name: 'teaching_assistant_id',
      label: 'Teaching assistant',
      type: 'select',
      required: true,
      options: options.data?.users.map((u) => ({
        value: u.id,
        label: String(u.full_name),
      })),
    },
    {
      name: 'course_id',
      label: 'Course',
      type: 'select',
      required: true,
      options: options.data?.courses.map((c) => ({
        value: c.id,
        label: String(c.title),
      })),
    },
  ];
  return (
    <>
      <ResourcePage
        config={{
          title: 'TA assignments',
          description: 'Assign active teaching assistants to courses.',
          path,
          columns: [
            {
              key: 'teaching_assistant.full_name',
              label: 'Teaching assistant',
            },
            { key: 'course.title', label: 'Course' },
            { key: 'course.status', label: 'Course status', format: 'badge' },
          ],
          detailPath: (r) => `${path}/${r.id}`,
          create: { fields, schema: assignTaSchema },
          actions: [
            {
              label: 'Remove assignment',
              method: 'delete',
              path: (r) => `${path}/${r.id}`,
              confirm: true,
              danger: true,
            },
          ],
        }}
      />
      {options.isError && (
        <p role="alert" className="page-content">
          Could not load assignment options.{' '}
          <button
            type="button"
            className="inline-link"
            onClick={() => options.refetch()}
          >
            Retry
          </button>
        </p>
      )}
    </>
  );
}

export function AuditPage() {
  const [current, setCurrent] = useState(1);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [selected, setSelected] = useState('');

  const logs = useQuery({
    queryKey: ['audit-logs', current, filters],
    queryFn: () =>
      page<Row>('/audit-logs', { page: current, limit: 20, ...filters }),
  });

  const detail = useQuery({
    queryKey: ['audit-detail', selected],
    queryFn: () => read<Row>(`/audit-logs/${selected}`),
    enabled: !!selected,
  });

  function apply(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const next: Record<string, string> = {};
    for (const key of [
      'action',
      'entity_type',
      'user_id',
      'start_date',
      'end_date',
    ]) {
      const val = String(data.get(key) || '').trim();
      if (val)
        next[key] =
          key === 'end_date'
            ? new Date(`${val}T23:59:59.999`).toISOString()
            : key === 'start_date'
              ? new Date(`${val}T00:00:00`).toISOString()
              : val;
    }
    setFilters(next);
    setCurrent(1);
  }

  const rows = (logs.data?.items || []).filter((r) =>
    ['action', 'entity_type', 'user_id', 'ip_address'].some((k) =>
      String(r[k] || '')
        .toLowerCase()
        .includes(debouncedSearch.toLowerCase()),
    ),
  );

  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <span className="eyebrow">ADMINISTRATION</span>
          <h1>Audit logs</h1>
          <p>Inspect recorded changes and their actors.</p>
        </div>
      </div>
      <section className="panel table-panel">
        <form className="filter-form" onSubmit={apply}>
          <label>
            Action
            <input name="action" placeholder="Exact action" />
          </label>
          <label>
            Entity type
            <input name="entity_type" placeholder="Exact entity type" />
          </label>
          <label>
            Actor ID
            <input name="user_id" placeholder="User ID" />
          </label>
          <label>
            From
            <input type="date" name="start_date" />
          </label>
          <label>
            To
            <input type="date" name="end_date" />
          </label>
          <button type="submit" className="button primary">
            Apply filters
          </button>
          <button
            type="reset"
            className="button secondary"
            onClick={() => {
              setFilters({});
              setCurrent(1);
              setSearch('');
            }}
          >
            Clear
          </button>
        </form>
        <div className="table-tools">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search this page"
          />
        </div>
        {logs.isLoading ? (
          <Loading />
        ) : logs.isError ? (
          <ErrorMessage error={logs.error} retry={() => logs.refetch()} />
        ) : !rows.length ? (
          <EmptyState />
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Action</th>
                  <th>Entity</th>
                  <th>Actor</th>
                  <th>IP address</th>
                  <th>Time</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>{String(r.action)}</td>
                    <td>{String(r.entity_type)}</td>
                    <td>{String(r.user_id || 'System')}</td>
                    <td>{String(r.ip_address || '—')}</td>
                    <td>{dateText(r.created_at)}</td>
                    <td>
                      <button
                        type="button"
                        className="inline-link"
                        onClick={() => setSelected(r.id)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination
          page={current}
          totalPages={logs.data?.totalPages || 1}
          onChange={setCurrent}
        />
      </section>
      {selected && (
        <DynamicModal title="Audit record" onClose={() => setSelected('')}>
          {detail.isLoading ? (
            <Loading />
          ) : detail.isError ? (
            <ErrorMessage error={detail.error} />
          ) : (
            detail.data && <DetailValues row={detail.data} />
          )}
        </DynamicModal>
      )}
    </div>
  );
}
