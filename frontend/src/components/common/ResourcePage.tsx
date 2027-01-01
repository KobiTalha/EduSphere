'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { z } from 'zod';
import { Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import { all, page as fetchPage, read, write } from '../../api/client';
import { useToast } from '../../contexts/ToastContext';
import { useDebounce } from '../../hooks/useDebounce';
import type { Row } from '../../types/domain';
import {
  Badge,
  dateText,
  display,
  EmptyState,
  ErrorMessage,
  Loading,
  Pagination,
  SearchBar,
  valueAt,
} from './WorkspaceUI';
import type { Field } from './WorkspaceUI';

// Code-split heavy modal forms via next/dynamic
const DynamicConfirmDialog = dynamic(
  () => import('./WorkspaceUI').then((m) => m.ConfirmDialog),
  { ssr: false },
);
const DynamicModal = dynamic(
  () => import('./WorkspaceUI').then((m) => m.Modal),
  { ssr: false },
);
const DynamicDataForm = dynamic(
  () => import('./WorkspaceUI').then((m) => m.DataForm),
  { ssr: false },
);

export type Column = { key: string; label: string; format?: 'badge' | 'date' };

export type Action = {
  label: string;
  labelFor?: (row: Row) => string;
  method?: 'post' | 'patch' | 'delete';
  path?: (row: Row) => string;
  fields?: Field[];
  schema?: z.ZodTypeAny;
  fieldsFor?: (row: Row) => Promise<{ fields: Field[]; schema?: z.ZodTypeAny }>;
  initial?: (row: Row) => Record<string, unknown>;
  body?: (row: Row, values: Record<string, unknown>) => object;
  confirm?: boolean;
  danger?: boolean;
  visible?: (row: Row) => boolean;
};

export type ResourceConfig = {
  title: string;
  description: string;
  path: string;
  columns: Column[];
  create?: {
    fields: Field[];
    schema?: z.ZodTypeAny;
    body?: (values: Record<string, unknown>) => object;
  };
  actions?: Action[];
  detailPath?: (row: Row) => string;
  link?: (row: Row) => string;
  rowAction?: { label: string; onClick: (row: Row) => void };
  filters?: { key: string; label: string; values: string[] }[];
  load?: () => Promise<Row[]>;
};

export function ResourcePage({
  config,
  embedded = false,
}: {
  config: ResourceConfig;
  embedded?: boolean;
}) {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [filter, setFilter] = useState('');
  const [sortKey, setSortKey] = useState('');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<{ action: Action; row?: Row } | null>(
    null,
  );
  const [detail, setDetail] = useState<Row | null>(null);
  const qc = useQueryClient();
  const { notify } = useToast();

  async function openAction(action: Action, row: Row) {
    mutation.reset();
    try {
      if (action.fieldsFor) {
        const resolved = await action.fieldsFor(row);
        setDialog({
          action: {
            ...action,
            fields: resolved.fields,
            schema: resolved.schema ?? action.schema,
          },
          row,
        });
      } else {
        setDialog({ action, row });
      }
    } catch (error) {
      notify(
        error instanceof Error ? error.message : 'Could not open this form.',
      );
    }
  }

  const fullList = !!debouncedSearch || !!filter || !!sortKey || !!config.load;
  const query = useQuery({
    queryKey: ['resource', config.path, fullList ? 'all' : page],
    queryFn: async () => {
      if (fullList) {
        const items = config.load
          ? await config.load()
          : await all<Row>(config.path);
        return {
          items,
          total: items.length,
          totalPages: Math.ceil(items.length / 10),
        };
      }
      return fetchPage<Row>(config.path, { page, limit: 10 });
    },
  });

  const detailQuery = useQuery({
    queryKey: ['detail', config.path, detail?.id],
    queryFn: () => read<Row>(config.detailPath!(detail!)),
    enabled: !!detail && !!config.detailPath,
  });

  const mutation = useMutation({
    mutationFn: ({
      action,
      row,
      values,
    }: {
      action: Action;
      row?: Row;
      values: Record<string, unknown>;
    }) =>
      write(
        action.method || 'post',
        row && action.path ? action.path(row) : config.path,
        action.body && row ? action.body(row, values) : values,
      ),
    onSuccess: () => {
      setDialog(null);
      qc.invalidateQueries();
      notify('Changes saved.');
    },
    onError: (error) =>
      notify(error instanceof Error ? error.message : 'The operation failed.'),
  });

  const rows = (query.data?.items || []).filter(
    (row) =>
      (!filter ||
        !config.filters?.[0] ||
        display(valueAt(row, config.filters[0].key)) === filter) &&
      config.columns.some((col) =>
        display(valueAt(row, col.key))
          .toLowerCase()
          .includes(debouncedSearch.toLowerCase()),
      ),
  );
  if (sortKey) {
    rows.sort((a, b) => {
      const left = valueAt(a, sortKey);
      const right = valueAt(b, sortKey);
      const leftNumber = typeof left === 'number' ? left : Number.NaN;
      const rightNumber = typeof right === 'number' ? right : Number.NaN;
      const leftDate = typeof left === 'string' ? Date.parse(left) : Number.NaN;
      const rightDate = typeof right === 'string' ? Date.parse(right) : Number.NaN;
      let result: number;
      if (Number.isFinite(leftNumber) && Number.isFinite(rightNumber)) {
        result = leftNumber - rightNumber;
      } else if (Number.isFinite(leftDate) && Number.isFinite(rightDate)) {
        result = leftDate - rightDate;
      } else {
        result = display(left).localeCompare(display(right), undefined, {
          numeric: true,
          sensitivity: 'base',
        });
      }
      return sortDirection === 'asc' ? result : -result;
    });
  }

  const size = 10;
  const current = fullList
    ? Math.min(page, Math.max(1, Math.ceil(rows.length / size)))
    : page;
  const visibleRows = fullList
    ? rows.slice((current - 1) * size, current * size)
    : rows;
  const totalPages = fullList
    ? Math.ceil(rows.length / size)
    : query.data?.totalPages || 1;

  const openCreate = () => {
    mutation.reset();
    setDialog({
      action: {
        label: 'Create',
        method: 'post',
        fields: config.create?.fields,
        schema: config.create?.schema,
        body: undefined,
      },
    });
  };

  function submit(values: Record<string, unknown>) {
    if (!dialog) return;
    const payload =
      !dialog.row && config.create?.body ? config.create.body(values) : values;
    mutation.mutate({ ...dialog, values: payload as Record<string, unknown> });
  }

  return (
    <section className={embedded ? 'resource-section' : 'page-content'}>
      {!embedded && (
        <div className="page-heading">
          <div>
            <span className="eyebrow">WORKSPACE</span>
            <h1>{config.title}</h1>
            <p>{config.description}</p>
          </div>
          {config.create && (
            <button type="button" className="button primary" onClick={openCreate}>
              <Plus size={16} /> Create
            </button>
          )}
        </div>
      )}
      {embedded && config.create && (
        <div className="section-actions">
          <button type="button" className="button primary" onClick={openCreate}>
            <Plus size={16} /> Create
          </button>
        </div>
      )}
      <div className="panel table-panel">
        <div className="table-tools">
          <SearchBar
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
          />
          {config.filters?.[0] && (
            <select
              aria-label={config.filters[0].label}
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All {config.filters[0].label}</option>
              {config.filters[0].values.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          )}
          <select
            aria-label="Sort by"
            value={sortKey}
            onChange={(e) => {
              setSortKey(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Default order</option>
            {config.columns.map((column) => (
              <option key={column.key} value={column.key}>
                Sort by {column.label}
              </option>
            ))}
          </select>
          <select
            aria-label="Sort direction"
            value={sortDirection}
            onChange={(e) => setSortDirection(e.target.value as 'asc' | 'desc')}
            disabled={!sortKey}
          >
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </div>
        {query.isLoading ? (
          <Loading />
        ) : query.isError ? (
          <ErrorMessage error={query.error} retry={() => query.refetch()} />
        ) : !rows.length ? (
          <EmptyState />
        ) : (
          <>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    {config.columns.map((c) => (
                      <th key={c.key}>{c.label}</th>
                    ))}
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.map((row) => (
                    <tr key={row.id}>
                      {config.columns.map((c, i) => (
                        <td key={c.key}>
                          {c.format === 'badge' ? (
                            <Badge value={valueAt(row, c.key)} />
                          ) : c.format === 'date' ? (
                            dateText(valueAt(row, c.key))
                          ) : i === 0 && config.link ? (
                            <Link className="inline-link" href={config.link(row)}>
                              {display(valueAt(row, c.key))}
                            </Link>
                          ) : (
                            display(valueAt(row, c.key))
                          )}
                        </td>
                      ))}
                      <td>
                        <div className="row-actions">
                          {config.detailPath && (
                            <button
                              type="button"
                              title="View details"
                              aria-label="View details"
                              onClick={() => setDetail(row)}
                            >
                              <Eye size={16} />
                            </button>
                          )}
                          {config.rowAction && (
                            <button
                              type="button"
                              onClick={() => config.rowAction?.onClick(row)}
                            >
                              {config.rowAction.label}
                            </button>
                          )}
                          {config.actions
                            ?.filter((a) => !a.visible || a.visible(row))
                            .map((a) => (
                              <button
                                key={a.label}
                                type="button"
                                title={a.labelFor?.(row) || a.label}
                                aria-label={a.labelFor?.(row) || a.label}
                                className={a.danger ? 'danger-text' : ''}
                                onClick={() => openAction(a, row)}
                              >
                                {a.danger ? (
                                  <Trash2 size={16} />
                                ) : a.fields || a.fieldsFor ? (
                                  <Pencil size={16} />
                                ) : (
                                  <span>{a.labelFor?.(row) || a.label}</span>
                                )}
                              </button>
                            ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={current}
              totalPages={totalPages}
              onChange={setPage}
            />
          </>
        )}
      </div>
      {dialog &&
        (dialog.action.confirm ? (
          <DynamicConfirmDialog
            title={
              dialog.row && dialog.action.labelFor
                ? dialog.action.labelFor(dialog.row)
                : dialog.action.label
            }
            onClose={() => setDialog(null)}
            onConfirm={() => submit({})}
            busy={mutation.isPending}
            error={mutation.error?.message}
          />
        ) : (
          <DynamicModal
            title={
              dialog.row
                ? dialog.action.label
                : `Create ${config.title.replace(/s$/, '')}`
            }
            onClose={() => setDialog(null)}
          >
            <DynamicDataForm
              fields={dialog.action.fields || []}
              schema={dialog.action.schema}
              initial={
                dialog.row
                  ? dialog.action.initial?.(dialog.row) || dialog.row
                  : {}
              }
              onlyChanged={!!dialog.row}
              onSubmit={submit}
              onClose={() => setDialog(null)}
              busy={mutation.isPending}
              error={mutation.error?.message}
            />
          </DynamicModal>
        ))}
      {detail && (
        <DynamicModal title="Record details" onClose={() => setDetail(null)}>
          {detailQuery.isLoading ? (
            <Loading />
          ) : detailQuery.isError ? (
            <ErrorMessage error={detailQuery.error} />
          ) : (
            <DetailValues row={detailQuery.data || detail} />
          )}
        </DynamicModal>
      )}
    </section>
  );
}

export function DetailValues({ row }: { row: object }) {
  return (
    <dl className="detail-values">
      {Object.entries(row)
        .filter(([key]) => !/(password|token|secret)/i.test(key))
        .map(([key, val]) => (
          <div key={key}>
            <dt>{key.replaceAll('_', ' ')}</dt>
            <dd>
              {typeof val === 'object' && val !== null ? (
                <pre>
                  {JSON.stringify(
                    val,
                    (k, v) =>
                      /(password|token|secret)/i.test(k) ? '[redacted]' : v,
                    2,
                  )}
                </pre>
              ) : typeof val === 'string' && /^https?:\/\//i.test(val) ? (
                <a
                  className="inline-link"
                  href={val}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open link ↗
                </a>
              ) : (
                display(val)
              )}
            </dd>
          </div>
        ))}
    </dl>
  );
}
