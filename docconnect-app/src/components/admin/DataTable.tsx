import { useMemo, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Download, Search } from 'lucide-react';
import { useLang } from '../../hooks/usePrefs';
import { downloadText, toCsv } from '../../lib/download';
import { Empty } from './ui';

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  sortValue?: (row: T) => string | number;
  csv?: (row: T) => string | number;
  align?: 'left' | 'right' | 'center';
  grow?: boolean;
  /** Holds buttons of its own, so a click here does not open the row. */
  isAction?: boolean;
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
  csvName, bulkActions, toolbarExtra, emptyNote,
}: Props<T>) {
  const { t, n } = useLang();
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
    const cols = columns.filter((c) => c.csv ?? c.sortValue);
    // The mark at the start lets Excel read Bangla.
    downloadText(`${csvName ?? 'export'}.csv`, `\uFEFF${toCsv([cols.map((c) => c.header), ...filtered.map((r) => cols.map((c) => (c.csv ?? c.sortValue!)(r)))])}`, 'text/csv');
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
              placeholder={t('Search', 'খুঁজুন')}
              aria-label={t('Search this list', 'এই তালিকায় খুঁজুন')}
            />
          </label>
        )}
        {toolbarExtra}
        <span className="dt-count">{t(`${filtered.length.toLocaleString('en-IN')} rows`, `${n(filtered.length)}টি সারি`)}</span>
        {csvName && (
          <button type="button" className="ad-btn ad-btn--ghost" onClick={exportCsv}>
            <Download size={14} aria-hidden="true" /> CSV
          </button>
        )}
      </div>

      {bulkActions && selected.length > 0 && (
        <div className="dt-bulk">
          <span>{t(`${selected.length} chosen`, `${n(selected.length)}টি বাছাই করা`)}</span>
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
                    aria-label={t("Choose this page", "এই পাতার সব বাছুন")}
                  />
                </th>
              )}
              {columns.map((c) => (
                <th
                  key={c.key}
                  className={`${c.align === 'right' ? 'dt-r' : c.align === 'center' ? 'dt-c' : ''}${c.sortValue ? ' dt-sortable' : ''}`}
                  aria-sort={sortKey === c.key ? (sortDir === 'asc' ? 'ascending' : 'descending') : undefined}
                >
                  {c.sortValue ? (
                    <button type="button" onClick={() => toggleSort(c.key)}>
                      {c.header}
                      {sortKey === c.key
                        ? (sortDir === 'asc' ? <ArrowUp size={12} aria-hidden="true" /> : <ArrowDown size={12} aria-hidden="true" />)
                        : <ArrowUpDown size={12} className="dt-sort-idle" aria-hidden="true" />}
                    </button>
                  ) : c.header}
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
                  tabIndex={onRowClick ? 0 : undefined}
                  onKeyDown={onRowClick ? (e) => { if (e.key === 'Enter' && e.target === e.currentTarget) onRowClick(row); } : undefined}
                >
                  {bulkActions && (
                    <td className="dt-check" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selected.includes(id)}
                        onChange={(e) => setSelected((s) => (e.target.checked ? [...s, id] : s.filter((x) => x !== id)))}
                        aria-label={t(`Choose ${id}`, `${id} বাছুন`)}
                      />
                    </td>
                  )}
                  {columns.map((c) => (
                    <td key={c.key} onClick={c.isAction ? (e) => e.stopPropagation() : undefined} className={`${c.align === 'right' ? 'dt-r' : c.align === 'center' ? 'dt-c' : ''}${c.grow ? ' dt-grow' : ''}`}>
                      {c.render(row)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {filtered.length === 0 && <Empty icon={<Search size={22} />} title={t('Nothing here', 'কিছু নেই')} note={emptyNote ?? t('Nothing matches. Try another search or filter.', 'কিছু মেলেনি। অন্যভাবে খুঁজে দেখুন।')} />}

      {pages > 1 && (
        <div className="dt-pager">
          <button type="button" className="ad-btn ad-btn--ghost" aria-label={t('Previous page', 'আগের পাতা')} disabled={clampedPage === 0} onClick={() => setPage(clampedPage - 1)}>
            <ChevronLeft size={15} />
          </button>
          <span>{t(`Page ${clampedPage + 1} of ${pages}`, `${n(pages)} পাতার ${n(clampedPage + 1)}`)}</span>
          <button type="button" className="ad-btn ad-btn--ghost" aria-label={t('Next page', 'পরের পাতা')} disabled={clampedPage >= pages - 1} onClick={() => setPage(clampedPage + 1)}>
            <ChevronRight size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
