import { useState, type FormEvent } from 'react';
import { ExternalLink, Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  deleteSiteItem,
  upsertSiteItem,
  type SiteItemAccent,
  type SiteItemData,
  type SiteItemKind,
} from '../../lib/portfolioStore';

interface SiteItemsTabProps {
  kind: SiteItemKind;
  heading: string;
  description: string;
  addLabel: string;
  items: SiteItemData[];
  busy: boolean;
  setBusy: (b: boolean) => void;
  onRefresh: () => Promise<void>;
  showToast: (kind: 'ok' | 'err', text: string) => void;
}

const INPUT_CLS =
  'w-full rounded-xl border border-white/15 bg-[#02050e] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none';
const LABEL_CLS = 'mb-1 block text-xs font-semibold text-slate-300';

const ACCENTS: SiteItemAccent[] = ['cyan', 'blue', 'indigo', 'purple', 'teal', 'amber'];
const PROCESS_ICONS = [
  { value: 'chat', label: 'Chat / Brief' },
  { value: 'lightbulb', label: 'Lightbulb / Concept' },
  { value: 'sliders', label: 'Sliders / Review' },
  { value: 'rocket', label: 'Rocket / Delivery' },
];
const SOCIAL_ICONS = [
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'telegram', label: 'Telegram' },
  { value: 'behance', label: 'Behance' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'link', label: 'Website / Generic Link' },
];

export function SiteItemsTab({
  kind,
  heading,
  description,
  addLabel,
  items,
  busy,
  setBusy,
  onRefresh,
  showToast,
}: SiteItemsTabProps) {
  const [editing, setEditing] = useState<Partial<SiteItemData> | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const labels = {
    title:
      kind === 'faq'
        ? 'Question (EN)'
        : kind === 'useful_link'
          ? 'Link Label (EN)'
          : kind === 'social_link'
            ? 'Platform Name (EN)'
            : kind === 'personal_detail'
              ? 'Label (EN)'
              : 'Step Title (EN)',
    titleBn:
      kind === 'faq'
        ? 'Question (বাংলা)'
        : kind === 'useful_link'
          ? 'Link Label (বাংলা)'
          : kind === 'social_link'
            ? 'Platform Name (বাংলা)'
            : kind === 'personal_detail'
              ? 'Label (বাংলা)'
              : 'Step Title (বাংলা)',
    body:
      kind === 'faq'
        ? 'Answer (EN)'
        : kind === 'personal_detail'
          ? 'Details (EN)'
          : 'Description (EN)',
    bodyBn:
      kind === 'faq'
        ? 'Answer (বাংলা)'
        : kind === 'personal_detail'
          ? 'Details (বাংলা)'
          : 'Description (বাংলা)',
  };

  const hasBody = kind === 'process' || kind === 'faq' || kind === 'personal_detail';
  const hasUrl = kind === 'useful_link' || kind === 'social_link';

  const openNew = () => {
    setEditing({
      kind,
      title: '',
      titleBn: '',
      body: '',
      bodyBn: '',
      url: '',
      icon: kind === 'process' ? 'lightbulb' : kind === 'social_link' ? 'link' : '',
      accent: 'cyan',
      meta: kind === 'process' ? String(items.length + 1).padStart(2, '0') : '',
      order: items.length,
    });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    try {
      await upsertSiteItem({
        id: editing.id,
        kind,
        title: editing.title ?? '',
        titleBn: editing.titleBn ?? editing.title ?? '',
        body: editing.body ?? '',
        bodyBn: editing.bodyBn ?? editing.body ?? '',
        url: editing.url ?? '',
        icon: editing.icon ?? '',
        accent: (editing.accent ?? 'cyan') as SiteItemAccent,
        meta: editing.meta ?? '',
        order: editing.order ?? items.length,
      });
      setEditing(null);
      await onRefresh();
      showToast('ok', `${heading} item saved.`);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to save item.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    try {
      await deleteSiteItem(id, kind);
      setConfirmDelete(null);
      await onRefresh();
      showToast('ok', 'Item deleted.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to delete item.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-white">{heading}</h2>
          <p className="text-xs text-slate-400">{description}</p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-bold text-white cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>{addLabel}</span>
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-10 text-center text-sm text-slate-400">
          No items yet. Click <span className="font-semibold text-cyan-300">{addLabel}</span> to add one.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-white/12 bg-white/[0.03] p-5"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    {kind === 'process' && item.meta && (
                      <span className="mb-1 inline-block rounded-full bg-cyan-500/15 px-2.5 py-0.5 font-mono-num text-[11px] font-bold text-cyan-300">
                        Step {item.meta}
                      </span>
                    )}
                    <h3 className="text-sm font-bold text-white">{item.title}</h3>
                    {item.titleBn && item.titleBn !== item.title && (
                      <p className="text-xs text-cyan-300/90">{item.titleBn}</p>
                    )}
                  </div>
                  <span className="shrink-0 text-[11px] font-semibold text-slate-500">
                    #{item.order}
                  </span>
                </div>
                {hasBody && item.body && (
                  <p className="line-clamp-3 text-xs leading-relaxed text-slate-400">{item.body}</p>
                )}
                {hasUrl && item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex max-w-full items-center gap-1 truncate text-xs text-cyan-400 hover:underline"
                  >
                    <ExternalLink className="h-3 w-3 shrink-0" />
                    <span className="truncate">{item.url}</span>
                  </a>
                )}
              </div>

              <div className="flex items-center gap-2 border-t border-white/10 pt-3">
                <button
                  type="button"
                  onClick={() => setEditing(item)}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-400/50 cursor-pointer"
                >
                  <Pencil className="h-3 w-3" />
                  <span>Edit</span>
                </button>
                {confirmDelete === item.id ? (
                  <>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleDelete(item.id)}
                      className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(null)}
                      className="rounded-lg border border-white/15 px-2.5 py-1.5 text-xs text-slate-300 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(item.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:border-rose-400 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Delete</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={(e) => void handleSave(e)}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-white/15 bg-[#081022] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-lg font-extrabold text-white">
                {editing.id ? `Edit ${heading}` : addLabel}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg border border-white/15 p-1.5 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={LABEL_CLS}>{labels.title}</label>
                <input
                  required
                  className={INPUT_CLS}
                  value={editing.title ?? ''}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={LABEL_CLS}>{labels.titleBn}</label>
                <input
                  className={INPUT_CLS}
                  value={editing.titleBn ?? ''}
                  onChange={(e) => setEditing({ ...editing, titleBn: e.target.value })}
                />
              </div>

              {hasBody && (
                <>
                  <div className="sm:col-span-2">
                    <label className={LABEL_CLS}>{labels.body}</label>
                    <textarea
                      rows={3}
                      required
                      className={INPUT_CLS}
                      value={editing.body ?? ''}
                      onChange={(e) => setEditing({ ...editing, body: e.target.value })}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={LABEL_CLS}>{labels.bodyBn}</label>
                    <textarea
                      rows={3}
                      className={INPUT_CLS}
                      value={editing.bodyBn ?? ''}
                      onChange={(e) => setEditing({ ...editing, bodyBn: e.target.value })}
                    />
                  </div>
                </>
              )}

              {hasUrl && (
                <div className="sm:col-span-2">
                  <label className={LABEL_CLS}>URL (https://...)</label>
                  <input
                    required
                    type="url"
                    placeholder="https://..."
                    className={INPUT_CLS}
                    value={editing.url ?? ''}
                    onChange={(e) => setEditing({ ...editing, url: e.target.value })}
                  />
                </div>
              )}

              {kind === 'process' && (
                <>
                  <div>
                    <label className={LABEL_CLS}>Step Number</label>
                    <input
                      placeholder="01"
                      className={INPUT_CLS}
                      value={editing.meta ?? ''}
                      onChange={(e) => setEditing({ ...editing, meta: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Icon</label>
                    <select
                      className={INPUT_CLS}
                      value={editing.icon ?? 'lightbulb'}
                      onChange={(e) => setEditing({ ...editing, icon: e.target.value })}
                    >
                      {PROCESS_ICONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Accent Color</label>
                    <select
                      className={INPUT_CLS}
                      value={editing.accent ?? 'cyan'}
                      onChange={(e) =>
                        setEditing({ ...editing, accent: e.target.value as SiteItemAccent })
                      }
                    >
                      {ACCENTS.map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              {kind === 'social_link' && (
                <div>
                  <label className={LABEL_CLS}>Platform Icon</label>
                  <select
                    className={INPUT_CLS}
                    value={editing.icon ?? 'link'}
                    onChange={(e) => setEditing({ ...editing, icon: e.target.value })}
                  >
                    {SOCIAL_ICONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className={LABEL_CLS}>Display Order</label>
                <input
                  type="number"
                  min={0}
                  max={10000}
                  className={INPUT_CLS}
                  value={editing.order ?? 0}
                  onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-white/10 pt-3">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
              >
                {busy ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
