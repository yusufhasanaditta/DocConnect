import { useMemo, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Download, Search } from 'lucide-react';
import { Empty } from './ui';

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  sortValue?: (row: T) => string | number;
  csv?: (row: T) => string | number;
  align?: 'left' | 'right' | 'center';
  grow?: boolean;
}

interface Props<T> {
  rows: T[];
  columns: Column<T>[];
  getId: (row: T) => string;
  searchKeys?: (row: T) => string;
  onRowClick?: (row: T) => void;
  pageSize?: number;
  csvName?: string;
  bulkActions?: (selectedIds: string[], clear: () => void) => ReactNode;
  toolbarExtra?: ReactNode;
  emptyNote?: string;
}

export function DataTable<T>({
  rows, columns, getId, searchKeys, onRowClick, pageSize = 12,
  csvName, bulkActions, toolbarExtra, emptyNote = 'Nothing matches the current filters.',
}: Props<T>) {
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);

  const q = query.trim().toLowerCase();
  const filtered = useMemo(() => {
    let out = rows;
    if (q && searchKeys) out = out.filter((r) => searchKeys(r).toLowerCase().includes(q));
    if (sortKey) {
      const col = columns.find((c) => c.key === sortKey);
      if (col?.sortValue) {
        out = [...out].sort((a, b) => {
          const av = col.sortValue!(a); const bv = col.sortValue!(b);
          const cmp = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv));
          return sortDir === 'asc' ? cmp : -cmp;
        });
      }
    }
    return out;
  }, [rows, q, searchKeys, sortKey, sortDir, columns]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const clampedPage = Math.min(page, pages - 1);
  const view = filtered.slice(clampedPage * pageSize, clampedPage * pageSize + pageSize);
  const viewIds = view.map(getId);
  const allOnPage = viewIds.length > 0 && viewIds.every((id) => selected.includes(id));

  const toggleSort = (key: string) => {
    if (sortKey === key) { setSortDir((d) => (d === 'asc' ? 'desc' : 'asc')); return; }
    setSortKey(key); setSortDir('asc');
  };

  const exportCsv = () => {
    const head = columns.map((c) => `"${c.header}"`).join(',');
    const body = filtered.map((r) =>
      columns.map((c) => `"${String(c.csv ? c.csv(r) : c.sortValue ? c.sortValue(r) : '').replace(/"/g, '""')}"`).join(','),
    ).join('\n');
    const blob = new Blob([`${head}\n${body}`], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${csvName ?? 'export'}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="dt">
      <div className="dt-toolbar">
        {searchKeys && (
          <label className="dt-search">
            <Search size={15} aria-hidden="true" />
            <input
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(0); }}
              placeholder="Search…"
              aria-label="Search table"
            />
          </label>
        )}
        {toolbarExtra}
        <span className="dt-count">{filtered.length.toLocaleString()} rows</span>
        {csvName && (
          <button type="button" className="ad-btn ad-btn--ghost" onClick={exportCsv}>
            <Download size={14} aria-hidden="true" /> CSV
          </button>
        )}
      </div>

      {bulkActions && selected.length > 0 && (
        <div className="dt-bulk">
          <span>{selected.length} selected</span>
          {bulkActions(selected, () => setSelected([]))}
        </div>
      )}

      <div className="dt-scroll">
        <table className="dt-table">
          <thead>
            <tr>
              {bulkActions && (
                <th className="dt-check">
                  <input
                    type="checkbox"
                    checked={allOnPage}
                    onChange={(e) => setSelected((s) =>
                      e.target.checked ? Array.from(new Set([...s, ...viewIds])) : s.filter((id) => !viewIds.includes(id)),
                    )}
                    aria-label="Select page"
                  />
                </th>
              )}
              {columns.map((c) => (
                <th
                  key={c.key}
                  className={`${c.align === 'right' ? 'dt-r' : c.align === 'center' ? 'dt-c' : ''}${c.sortValue ? ' dt-sortable' : ''}`}
                  onClick={c.sortValue ? () => toggleSort(c.key) : undefined}
                >
                  {c.header}
                  {c.sortValue && (
                    sortKey === c.key
                      ? (sortDir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />)
                      : <ArrowUpDown size={12} className="dt-sort-idle" />
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {view.map((row) => {
              const id = getId(row);
              return (
                <tr
                  key={id}
                  className={onRowClick ? 'dt-clickable' : ''}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                >
                  {bulkActions && (
                    <td className="dt-check" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selected.includes(id)}
                        onChange={(e) => setSelected((s) => (e.target.checked ? [...s, id] : s.filter((x) => x !== id)))}
                        aria-label={`Select ${id}`}
                      />
                    </td>
                  )}
                  {columns.map((c) => (
                    <td key={c.key} className={`${c.align === 'right' ? 'dt-r' : c.align === 'center' ? 'dt-c' : ''}${c.grow ? ' dt-grow' : ''}`}>
                      {c.render(row)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {filtered.length === 0 && <Empty icon={<Search size={22} />} title="No results" note={emptyNote} />}

      {pages > 1 && (
        <div className="dt-pager">
          <button type="button" className="ad-btn ad-btn--ghost" aria-label="Previous page" disabled={clampedPage === 0} onClick={() => setPage(clampedPage - 1)}>
            <ChevronLeft size={15} />
          </button>
          <span>Page {clampedPage + 1} of {pages}</span>
          <button type="button" className="ad-btn ad-btn--ghost" aria-label="Next page" disabled={clampedPage >= pages - 1} onClick={() => setPage(clampedPage + 1)}>
            <ChevronRight size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
