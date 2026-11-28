"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  APPLIES_LABEL,
  CONDITIONS,
  DEFAULT_PROFILE,
  DOCUMENTS,
  EMPTY_META,
  GROUPS,
  HANDLED_OPTIONS,
  INITIAL_MILESTONES,
  MOCK_CONTEXT,
  STATUS_LABEL,
  VIEWS,
  VIEW_LABEL,
  applyStatus,
  cellStatus,
  computeProgress,
  daysBetween,
  deadlineLabel,
  initialStatuses,
  matchesStatus,
  viewStatus,
  type AdminDocument,
  type AdminProfile,
  type ConditionKey,
  type DocMeta,
  type GroupKey,
  type HandledAt,
  type MetaMap,
  type Milestone,
  type MilestoneStatus,
  type Party,
  type Progress,
  type Status,
  type StatusMap,
  type View,
} from "@/lib/administrasi/data";
import { clearState, loadState, saveState } from "@/lib/administrasi/storage";

const ME = MOCK_CONTEXT.me;

const STATUS_ICON: Record<Status, string> = {
  belum: "○",
  proses: "◐",
  selesai: "✓",
  na: "—",
};

const STATUS_STYLE: Record<Status, string> = {
  belum:
    "border border-[var(--adm-line)] bg-[var(--adm-surface)] text-[var(--adm-ink-soft)]",
  proses: "border border-transparent bg-[var(--adm-butter)] text-[var(--adm-ink)]",
  selesai: "border border-transparent bg-[var(--adm-sage)] text-[var(--adm-ink)]",
  na: "border border-dashed border-[var(--adm-line)] bg-transparent text-[var(--adm-ink-soft)]",
};

const FIELD =
  "min-h-11 w-full rounded-xl border border-[var(--adm-line)] bg-[var(--adm-bg)] px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-[var(--adm-accent)]";

const ROW_GRID = "lg:grid-cols-[minmax(0,1fr)_110px_220px]";

const PARTY_SHORT: Record<Party, string> = { cpp: "Pria", cpw: "Wanita" };

function viewHint(view: View, byView: Record<View, Progress>): string {
  if (view === "all") {
    return `Gabungan: ${byView.cpp.total} dokumen Pria + ${byView.cpw.total} dokumen Wanita`;
  }
  return `Hanya dokumen ${VIEW_LABEL[view]}`;
}

type StatusFilter = "all" | "belum" | "proses" | "selesai";

function todayISO(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

const subscribeNoop = () => () => {};

/**
 * Data tersimpan hanya ada di browser, jadi isi halaman baru dirender setelah
 * hidrasi. Dengan begitu HTML dari server dan klien tidak pernah berbeda.
 */
export default function AdministrasiView() {
  const hydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  if (!hydrated) {
    return (
      <main className="adm min-h-screen px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Administrasi
          </h1>
          <p className="mt-2 text-[var(--adm-ink-soft)]">Memuat data…</p>
        </div>
      </main>
    );
  }
  return <AdministrasiContent />;
}

function AdministrasiContent() {
  const [saved] = useState(loadState);
  const [today] = useState(todayISO);
  const [customDocs, setCustomDocs] = useState<AdminDocument[]>(
    () => saved?.customDocs ?? [],
  );
  const [statuses, setStatuses] = useState<StatusMap>(
    () => saved?.statuses ?? initialStatuses(),
  );
  const [meta, setMeta] = useState<MetaMap>(() => saved?.meta ?? {});
  const [profile, setProfile] = useState<AdminProfile>(
    () => saved?.profile ?? DEFAULT_PROFILE,
  );
  const [milestones, setMilestones] = useState<Milestone[]>(
    () => saved?.milestones ?? INITIAL_MILESTONES,
  );
  const [view, setView] = useState<View>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);

  const docs = useMemo(() => [...DOCUMENTS, ...customDocs], [customDocs]);

  useEffect(() => {
    saveState({ statuses, profile, milestones, customDocs, meta });
  }, [statuses, profile, milestones, customDocs, meta]);

  function resetAll() {
    if (
      !window.confirm(
        "Reset semua status, profil, dokumen tambahan, dan catatan administrasi?",
      )
    ) {
      return;
    }
    clearState();
    setCustomDocs([]);
    setStatuses(initialStatuses());
    setMeta({});
    setProfile(DEFAULT_PROFILE);
    setMilestones(INITIAL_MILESTONES);
    setDetailId(null);
  }

  // Progress tiap tampilan (untuk label tab) dan untuk tampilan yang aktif.
  const progressByView = useMemo(
    () =>
      Object.fromEntries(
        VIEWS.map((v) => [v, computeProgress(docs, statuses, profile, v)]),
      ) as Record<View, Progress>,
    [docs, statuses, profile],
  );
  const progress = progressByView[view];
  const overall = progressByView.all;

  /** Status dokumen pada tampilan aktif. */
  const statusOf = (d: AdminDocument) => viewStatus(d, statuses, profile, view);

  // "Siap daftar KUA" selalu memakai gabungan keduanya, apa pun tab yang aktif.
  const remainingOverall = overall.total - overall.done;
  const ready = overall.total > 0 && overall.done === overall.total;

  function setStatus(doc: AdminDocument, status: Status) {
    setStatuses((prev) => applyStatus(doc, prev, view, status));
    setOpenMenu(null);
  }

  function markGroupDone(group: GroupKey) {
    setStatuses((prev) => {
      let next = prev;
      for (const doc of docs) {
        if (doc.group !== group) continue;
        const s = viewStatus(doc, prev, profile, view);
        if (s !== null && s !== "na") next = applyStatus(doc, next, view, "selesai");
      }
      return next;
    });
  }

  function updateMeta(id: string, patch: Partial<DocMeta>) {
    setMeta((prev) => ({ ...prev, [id]: { ...(prev[id] ?? EMPTY_META), ...patch } }));
  }

  function addDoc(
    input: Pick<AdminDocument, "title" | "group" | "handledAt" | "appliesTo">,
  ) {
    const id = `custom-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    setCustomDocs((prev) => [...prev, { ...input, id, isCustom: true }]);
    setStatuses((prev) => ({ ...prev, [id]: { cpp: "belum", cpw: "belum" } }));
    setNewOpen(false);
    setDetailId(id);
  }

  function renameDoc(id: string, title: string) {
    setCustomDocs((prev) => prev.map((d) => (d.id === id ? { ...d, title } : d)));
  }

  function deleteDoc(id: string) {
    setCustomDocs((prev) => prev.filter((d) => d.id !== id));
    setStatuses((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setMeta((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setDetailId(null);
  }

  function setMilestoneStatus(key: Milestone["key"], status: MilestoneStatus) {
    if (
      key === "daftar-kua" &&
      status === "selesai" &&
      !ready &&
      !window.confirm(
        `Masih ada ${remainingOverall} dokumen yang belum selesai. Tetap tandai selesai?`,
      )
    ) {
      return;
    }
    setMilestones((prev) =>
      prev.map((m) => (m.key === key ? { ...m, status } : m)),
    );
  }

  function setMilestoneDate(key: Milestone["key"], date: string) {
    setMilestones((prev) => prev.map((m) => (m.key === key ? { ...m, date } : m)));
  }

  // ---- filter -----------------------------------------------------------
  const q = query.trim().toLowerCase();

  function isVisible(doc: AdminDocument): boolean {
    const s = statusOf(doc);
    if (s === null) return false; // dokumen tidak berlaku untuk pihak di tab ini
    if (statusFilter !== "all" && !matchesStatus(doc, statuses, profile, view, statusFilter)) {
      return false;
    }
    if (q) {
      const hay = `${doc.title} ${doc.formCode ?? ""} ${doc.handledAt}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  const visibleCount = docs.filter(isVisible).length;

  // ---- langkah berikutnya (mengikuti tab): terlambat dulu, lalu berproses ----
  function isOverdue(doc: AdminDocument): boolean {
    const dl = meta[doc.id]?.deadline;
    return !!dl && daysBetween(today, dl) < 0;
  }
  const remainingInView = docs.filter((d) => {
    const s = statusOf(d);
    return s !== null && s !== "selesai" && s !== "na";
  });
  const nextUp = [...remainingInView]
    .sort((a, b) => {
      const rank = (d: AdminDocument) =>
        (isOverdue(d) ? 0 : 2) + (statusOf(d) === "proses" ? 0 : 1);
      return rank(a) - rank(b);
    })
    .slice(0, 2);

  const detailDoc = detailId ? docs.find((d) => d.id === detailId) : undefined;

  return (
    <main className="adm min-h-screen px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="mx-auto max-w-6xl space-y-6">
        <header>
          <p className="text-sm text-[var(--adm-ink-soft)]">Wedding Planner</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Administrasi
          </h1>
          <p className="mt-1 max-w-2xl text-[var(--adm-ink-soft)]">
            Pantau dokumen nikah dari RT/RW sampai KUA. Pilih tampilan{" "}
            <strong>Semua</strong> untuk gabungan, atau lihat per calon pengantin.
            Ketuk kotak untuk menandai selesai, ketuk nama dokumen untuk detail.
          </p>
        </header>

        <ViewTabs view={view} onChange={setView} progressByView={progressByView} />

        <div
          role="tabpanel"
          id="adm-panel"
          aria-labelledby={`adm-tab-${view}`}
          className="space-y-6"
        >
          {/* Ringkasan */}
          <section
            aria-label="Ringkasan progress"
            className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]"
          >
            <div className="rounded-3xl border border-[var(--adm-line)] bg-[var(--adm-surface)] p-5 sm:p-6">
              <div className="flex flex-col items-center gap-5 sm:flex-row">
                <ProgressRing done={progress.done} total={progress.total} />
                <div className="w-full">
                  <p className="text-sm font-medium text-[var(--adm-ink-soft)]">
                    {viewHint(view, progressByView)}
                  </p>
                  <p className="text-lg font-semibold">
                    {progress.done} dari {progress.total} dokumen selesai
                  </p>
                  <p className="mb-3 text-sm text-[var(--adm-ink-soft)]">
                    {progress.total - progress.done === 0
                      ? "Semua beres."
                      : `${progress.total - progress.done} lagi untuk diselesaikan.`}
                  </p>
                  <ProgressBar progress={progress} label={VIEW_LABEL[view]} />
                </div>
              </div>
              <ul className="mt-5 flex flex-wrap gap-2 text-sm">
                <Chip label="Selesai" value={progress.done} status="selesai" />
                <Chip label="Berproses" value={progress.proses} status="proses" />
                <Chip label="Belum" value={progress.belum} status="belum" />
                <Chip label="Tidak berlaku" value={progress.na} status="na" />
              </ul>
            </div>

            <div className="space-y-4">
              <div
                className={`rounded-3xl p-5 sm:p-6 ${ready ? "adm-pop" : ""} ${
                  ready ? "bg-[var(--adm-sage)]" : "bg-[var(--adm-blush)]"
                }`}
                role="status"
              >
                <p className="text-sm font-medium opacity-80">Siap daftar KUA</p>
                <p className="mt-1 text-xl font-semibold">
                  {ready
                    ? "Siap daftar! 🎉"
                    : `Belum siap — ${remainingOverall} dokumen lagi`}
                </p>
                <p className="mt-1 text-sm opacity-80">
                  {ready
                    ? "Semua dokumen sudah beres. Saatnya daftar ke KUA."
                    : "Dihitung dari gabungan kedua calon pengantin, apa pun tab yang dibuka."}
                </p>
              </div>

              {nextUp.length > 0 && (
                <div className="rounded-3xl border border-[var(--adm-line)] bg-[var(--adm-surface)] p-5">
                  <p className="text-sm font-medium text-[var(--adm-ink-soft)]">
                    Langkah berikutnya
                  </p>
                  <ul className="mt-2 space-y-2">
                    {nextUp.map((d) => (
                      <li key={d.id} className="flex items-start gap-2">
                        <span aria-hidden className="mt-0.5">
                          {STATUS_ICON[statusOf(d) ?? "belum"]}
                        </span>
                        <span className="min-w-0 text-sm">
                          <button
                            type="button"
                            onClick={() => setDetailId(d.id)}
                            className="text-left underline-offset-2 hover:underline"
                          >
                            {d.title}
                          </button>{" "}
                          <HandledBadge value={d.handledAt} code={d.formCode} />
                          {isOverdue(d) && (
                            <span className="ml-1 font-medium text-[var(--adm-accent)]">
                              · {deadlineLabel(daysBetween(today, meta[d.id].deadline))}
                            </span>
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>

          {/* Profil administrasi */}
          <details className="rounded-3xl border border-[var(--adm-line)] bg-[var(--adm-surface)] p-5">
            <summary className="cursor-pointer select-none font-medium">
              Profil administrasi{" "}
              <span className="text-sm font-normal text-[var(--adm-ink-soft)]">
                — atur dokumen yang berlaku untuk kalian
              </span>
            </summary>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {CONDITIONS.map((c) => (
                <li
                  key={c.key}
                  className="flex items-start justify-between gap-3 rounded-2xl bg-[var(--adm-bg)] p-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{c.question}</p>
                    <p className="text-sm text-[var(--adm-ink-soft)]">{c.affects}</p>
                  </div>
                  <Switch
                    checked={profile[c.key]}
                    label={c.question}
                    onChange={(v) =>
                      setProfile((p) => ({ ...p, [c.key as ConditionKey]: v }))
                    }
                  />
                </li>
              ))}
            </ul>
          </details>

          {/* Toolbar */}
          <section aria-label="Filter" className="space-y-3">
            <Segmented
              label="Filter status"
              value={statusFilter}
              onChange={(v) => setStatusFilter(v as StatusFilter)}
              options={[
                ["all", "Semua status"],
                ["belum", "Belum"],
                ["proses", "Berproses"],
                ["selesai", "Selesai"],
              ]}
            />
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari dokumen, mis. KTP atau N1"
                aria-label="Cari dokumen"
                className={`${FIELD} sm:flex-1`}
              />
              <button
                type="button"
                onClick={() => setNewOpen(true)}
                className="min-h-11 rounded-xl bg-[var(--adm-ink)] px-5 text-sm font-medium text-[var(--adm-bg)]"
              >
                + Tambah dokumen
              </button>
            </div>
          </section>

          {/* Daftar dokumen */}
          <section aria-label="Daftar dokumen" className="space-y-4">
            {visibleCount === 0 && (
              <div className="rounded-3xl border border-dashed border-[var(--adm-line)] p-8 text-center text-[var(--adm-ink-soft)]">
                {statusFilter === "belum" || statusFilter === "proses"
                  ? "Tidak ada dokumen di filter ini. Semua sudah selesai 🎉"
                  : "Tidak ada dokumen yang cocok dengan filter."}
              </div>
            )}

            {GROUPS.map((group) => {
              const groupDocs = docs.filter((d) => d.group === group.key && isVisible(d));
              if (groupDocs.length === 0) return null;
              const gp = groupProgress(docs, group.key, statuses, profile, view);
              const isCollapsed = collapsed[group.key] ?? false;
              return (
                <div
                  key={group.key}
                  className="overflow-hidden rounded-3xl border border-[var(--adm-line)] bg-[var(--adm-surface)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-[var(--adm-lilac)] px-4 py-3 sm:px-5">
                    <button
                      type="button"
                      onClick={() =>
                        setCollapsed((c) => ({ ...c, [group.key]: !isCollapsed }))
                      }
                      aria-expanded={!isCollapsed}
                      className="flex min-h-11 items-center gap-2 text-left"
                    >
                      <span aria-hidden>{isCollapsed ? "▸" : "▾"}</span>
                      <span>
                        <span className="block font-semibold">{group.title}</span>
                        <span className="block text-xs text-[var(--adm-ink-soft)]">
                          {group.hint} · {gp.done}/{gp.total} selesai
                        </span>
                      </span>
                    </button>
                    {gp.total > gp.done && (
                      <button
                        type="button"
                        onClick={() => markGroupDone(group.key)}
                        className="min-h-11 rounded-full border border-[var(--adm-line)] bg-[var(--adm-surface)] px-4 text-sm font-medium"
                      >
                        Tandai semua selesai
                      </button>
                    )}
                  </div>

                  {!isCollapsed && (
                    <>
                      <div
                        aria-hidden
                        className="hidden grid-cols-[minmax(0,1fr)_110px_220px] gap-3 border-b border-[var(--adm-line)] px-5 py-2 text-xs font-medium uppercase tracking-wide text-[var(--adm-ink-soft)] lg:grid"
                      >
                        <span>Dokumen</span>
                        <span>Diurus di</span>
                        <span>Status</span>
                      </div>
                      <ul className="divide-y divide-[var(--adm-line)]">
                        {groupDocs.map((doc) => {
                          const s = statusOf(doc) ?? "belum";
                          return (
                            <li
                              key={doc.id}
                              className={`grid gap-3 px-4 py-3 sm:px-5 ${ROW_GRID} lg:items-center`}
                            >
                              <div className="min-w-0">
                                <button
                                  type="button"
                                  onClick={() => setDetailId(doc.id)}
                                  aria-label={`Buka detail: ${doc.title}`}
                                  className="-mx-1 min-h-11 rounded-lg px-1 text-left font-medium underline-offset-2 hover:underline"
                                >
                                  {doc.title}
                                </button>
                                <DocMetaLine
                                  doc={doc}
                                  meta={meta[doc.id]}
                                  today={today}
                                  status={s}
                                />
                                <p className="mt-1 lg:hidden">
                                  <HandledBadge value={doc.handledAt} code={doc.formCode} />
                                </p>
                              </div>
                              <div className="hidden lg:block">
                                <HandledBadge value={doc.handledAt} code={doc.formCode} />
                              </div>
                              <StatusCell
                                doc={doc}
                                status={s}
                                hint={
                                  view === "all"
                                    ? mixedHint(doc, statuses, profile)
                                    : undefined
                                }
                                lockedByProfile={
                                  doc.conditionKey !== undefined &&
                                  !profile[doc.conditionKey]
                                }
                                menuId={doc.id}
                                openMenu={openMenu}
                                setOpenMenu={setOpenMenu}
                                onSet={(next) => setStatus(doc, next)}
                              />
                            </li>
                          );
                        })}
                      </ul>
                    </>
                  )}
                </div>
              );
            })}
          </section>
        </div>

        {/* Milestone */}
        <section aria-label="Pendaftaran KUA" className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight">
            Daftar ke KUA &amp; Bimbingan Pranikah
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {milestones.map((m) => (
              <div
                key={m.key}
                className="rounded-3xl border border-[var(--adm-line)] bg-[var(--adm-surface)] p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">{m.title}</h3>
                    <p className="mt-1 text-sm text-[var(--adm-ink-soft)]">
                      {m.description}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${STATUS_STYLE[m.status]}`}
                  >
                    {STATUS_ICON[m.status]} {STATUS_LABEL[m.status]}
                  </span>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <label className="text-sm">
                    <span className="mb-1 block text-[var(--adm-ink-soft)]">Status</span>
                    <select
                      value={m.status}
                      onChange={(e) =>
                        setMilestoneStatus(m.key, e.target.value as MilestoneStatus)
                      }
                      className={FIELD}
                    >
                      <option value="belum">Belum Mulai</option>
                      <option value="proses">Sedang Berproses</option>
                      <option value="selesai">Selesai</option>
                    </select>
                  </label>
                  <label className="text-sm">
                    <span className="mb-1 block text-[var(--adm-ink-soft)]">Tanggal</span>
                    <input
                      type="date"
                      value={m.date}
                      onChange={(e) => setMilestoneDate(m.key, e.target.value)}
                      className={FIELD}
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        </section>

        <footer className="space-y-2 pb-8 text-sm text-[var(--adm-ink-soft)]">
          <p>
            <strong>Keterangan:</strong> N1, N2, N3, N4, N6, N10 diurus di Kantor
            Kelurahan.
          </p>
          <a
            href="https://simkah4.kemenag.go.id/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-full border border-[var(--adm-line)] bg-[var(--adm-surface)] px-4 font-medium text-[var(--adm-ink)]"
          >
            Buka SIMKAH ↗
          </a>
          <p>
            Data tersimpan otomatis di browser ini.{" "}
            <button
              type="button"
              onClick={resetAll}
              className="min-h-11 underline underline-offset-2"
            >
              Reset semua
            </button>
          </p>
        </footer>
      </div>

      {detailDoc && (
        <DetailPanel
          key={detailDoc.id}
          doc={detailDoc}
          view={view}
          statuses={statuses}
          profile={profile}
          meta={meta[detailDoc.id] ?? EMPTY_META}
          today={today}
          onClose={() => setDetailId(null)}
          onSetStatus={(s) => setStatus(detailDoc, s)}
          onMeta={(patch) => updateMeta(detailDoc.id, patch)}
          onRename={(title) => renameDoc(detailDoc.id, title)}
          onDelete={() => {
            if (window.confirm(`Hapus dokumen "${detailDoc.title}"?`)) {
              deleteDoc(detailDoc.id);
            }
          }}
        />
      )}

      {newOpen && <NewDocDialog onClose={() => setNewOpen(false)} onCreate={addDoc} />}
    </main>
  );
}

// ---- komponen kecil -------------------------------------------------------

function groupProgress(
  docs: AdminDocument[],
  group: GroupKey,
  statuses: StatusMap,
  profile: AdminProfile,
  view: View,
) {
  // Tab Semua = jumlah tab Pria + tab Wanita (sama seperti progress utama).
  const views: View[] = view === "all" ? ["cpp", "cpw"] : [view];
  let done = 0;
  let total = 0;
  for (const doc of docs) {
    if (doc.group !== group) continue;
    for (const v of views) {
      const s = viewStatus(doc, statuses, profile, v);
      if (s === null || s === "na") continue;
      total += 1;
      if (s === "selesai") done += 1;
    }
  }
  return { done, total };
}

/** Di tab Semua: bila baru satu pihak yang selesai, sebutkan siapa (mis. "Wanita selesai"). */
function mixedHint(
  doc: AdminDocument,
  statuses: StatusMap,
  profile: AdminProfile,
): string | undefined {
  const cells = (["cpp", "cpw"] as Party[])
    .map((party) => ({ party, s: cellStatus(doc, party, statuses, profile) }))
    .filter((x): x is { party: Party; s: Status } => x.s !== null && x.s !== "na");
  if (cells.length !== 2) return undefined;
  const done = cells.filter((x) => x.s === "selesai");
  return done.length === 1 ? `${PARTY_SHORT[done[0].party]} selesai` : undefined;
}

/** Tiga tampilan: Semua (gabungan) · Calon Pengantin Pria · Calon Pengantin Wanita. */
function ViewTabs({
  view,
  onChange,
  progressByView,
}: {
  view: View;
  onChange: (v: View) => void;
  progressByView: Record<View, Progress>;
}) {
  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const i = VIEWS.indexOf(view);
    let next: View | null = null;
    if (e.key === "ArrowRight") next = VIEWS[(i + 1) % VIEWS.length];
    else if (e.key === "ArrowLeft") next = VIEWS[(i - 1 + VIEWS.length) % VIEWS.length];
    else if (e.key === "Home") next = VIEWS[0];
    else if (e.key === "End") next = VIEWS[VIEWS.length - 1];
    if (next === null) return;
    e.preventDefault();
    onChange(next);
    document.getElementById(`adm-tab-${next}`)?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label="Tampilan dokumen"
      onKeyDown={onKeyDown}
      className="grid gap-2 rounded-3xl bg-[var(--adm-surface)] p-1.5 ring-1 ring-[var(--adm-line)] sm:grid-cols-3"
    >
      {VIEWS.map((v) => {
        const active = v === view;
        const p = progressByView[v];
        return (
          <button
            key={v}
            id={`adm-tab-${v}`}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls="adm-panel"
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(v)}
            className={`flex min-h-14 flex-col items-start justify-center rounded-2xl px-4 py-2 text-left transition-colors ${
              active
                ? "bg-[var(--adm-ink)] text-[var(--adm-bg)]"
                : "text-[var(--adm-ink)] hover:bg-[var(--adm-bg)]"
            }`}
          >
            <span className="text-sm font-semibold uppercase tracking-wide">
              {VIEW_LABEL[v]}
              {v === ME && <span className="ml-1 font-normal normal-case opacity-70">· kamu</span>}
            </span>
            <span className={`text-xs ${active ? "opacity-80" : "text-[var(--adm-ink-soft)]"}`}>
              {p.done}/{p.total} selesai
              {v === "all" && " · gabungan keduanya"}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function DocMetaLine({
  doc,
  meta,
  today,
  status,
}: {
  doc: AdminDocument;
  meta: DocMeta | undefined;
  today: string;
  status: Status;
}) {
  const days = meta?.deadline ? daysBetween(today, meta.deadline) : null;
  const overdue = days !== null && days < 0 && status !== "selesai" && status !== "na";
  const hasAny = doc.isCustom || days !== null || meta?.pic || meta?.note;
  if (!hasAny) return null;
  return (
    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--adm-ink-soft)]">
      {doc.isCustom && (
        <span className="rounded-full bg-[var(--adm-blush)] px-2 py-0.5 font-medium text-[var(--adm-ink)]">
          Tambahan
        </span>
      )}
      {days !== null && (
        <span className={overdue ? "font-semibold text-[var(--adm-accent)]" : ""}>
          <span aria-hidden>⏱ </span>
          {status === "selesai" ? "Tenggat " + meta?.deadline : deadlineLabel(days)}
        </span>
      )}
      {meta?.pic && (
        <span>
          <span aria-hidden>👤 </span>
          {meta.pic}
        </span>
      )}
      {meta?.note && (
        <span>
          <span aria-hidden>📝 </span>
          Ada catatan
        </span>
      )}
    </p>
  );
}

function ProgressRing({ done, total }: { done: number; total: number }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const pct = total === 0 ? 0 : done / total;
  return (
    <div
      className="relative h-36 w-36 shrink-0"
      role="img"
      aria-label={`${done} dari ${total} dokumen selesai`}
    >
      <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
        <circle cx="64" cy="64" r={r} fill="none" strokeWidth="12" stroke="var(--adm-line)" />
        <circle
          cx="64"
          cy="64"
          r={r}
          fill="none"
          strokeWidth="12"
          strokeLinecap="round"
          stroke="var(--adm-sage-strong)"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          style={{ transition: "stroke-dashoffset 0.4s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-semibold">{Math.round(pct * 100)}%</span>
        <span className="text-xs text-[var(--adm-ink-soft)]">
          {done} / {total}
        </span>
      </div>
    </div>
  );
}

function ProgressBar({ progress, label }: { progress: Progress; label: string }) {
  const pct = progress.total === 0 ? 0 : (progress.done / progress.total) * 100;
  return (
    <div
      role="progressbar"
      aria-label={`Progress ${label}`}
      aria-valuemin={0}
      aria-valuemax={progress.total}
      aria-valuenow={progress.done}
      className="h-2.5 overflow-hidden rounded-full bg-[var(--adm-line)]"
    >
      <div
        className="h-full rounded-full bg-[var(--adm-sage-strong)]"
        style={{ width: `${pct}%`, transition: "width 0.4s ease" }}
      />
    </div>
  );
}

function Chip({
  label,
  value,
  status,
}: {
  label: string;
  value: number;
  status: Status;
}) {
  return (
    <li className={`rounded-full px-3 py-1.5 ${STATUS_STYLE[status]}`}>
      <span aria-hidden>{STATUS_ICON[status]} </span>
      {label} <strong>{value}</strong>
    </li>
  );
}

function HandledBadge({ value, code }: { value: string; code?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--adm-lilac)] px-2.5 py-0.5 text-xs font-medium">
      {code && <span className="font-semibold">{code}</span>}
      {code && <span aria-hidden>·</span>}
      {value}
    </span>
  );
}

function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="relative inline-flex h-11 w-14 shrink-0 items-center"
    >
      <span
        className={`h-7 w-12 rounded-full border border-[var(--adm-line)] transition-colors ${
          checked ? "bg-[var(--adm-sage-strong)]" : "bg-[var(--adm-line)]"
        }`}
      />
      <span
        className={`absolute left-1 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-5" : ""
        }`}
      />
    </button>
  );
}

function Segmented({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex flex-wrap gap-1 rounded-2xl bg-[var(--adm-surface)] p-1 ring-1 ring-[var(--adm-line)]"
    >
      {options.map(([v, text]) => (
        <button
          key={v}
          type="button"
          aria-pressed={value === v}
          onClick={() => onChange(v)}
          className={`min-h-11 rounded-xl px-4 text-sm font-medium ${
            value === v
              ? "bg-[var(--adm-ink)] text-[var(--adm-bg)]"
              : "text-[var(--adm-ink-soft)]"
          }`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

function StatusCell({
  doc,
  status,
  hint,
  lockedByProfile,
  menuId,
  openMenu,
  setOpenMenu,
  onSet,
}: {
  doc: AdminDocument;
  status: Status;
  /** Keterangan kecil di bawah status (tab Semua, saat baru satu pihak selesai). */
  hint?: string;
  /** Item kondisional yang dimatikan lewat Profil Administrasi. */
  lockedByProfile: boolean;
  menuId: string;
  openMenu: string | null;
  setOpenMenu: (id: string | null) => void;
  onSet: (s: Status) => void;
}) {
  const open = openMenu === menuId;

  if (lockedByProfile) {
    return (
      <div
        className={`flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm ${STATUS_STYLE.na}`}
        title="Atur di Profil administrasi"
      >
        <span aria-hidden>{STATUS_ICON.na}</span>
        <span className="text-xs">Tidak berlaku</span>
      </div>
    );
  }

  return (
    <div
      className="relative"
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpenMenu(null);
      }}
    >
      <div className="flex rounded-xl">
        <button
          type="button"
          onClick={() => onSet(status === "selesai" ? "belum" : "selesai")}
          aria-label={`${STATUS_LABEL[status]}${hint ? ` (${hint})` : ""}: ${doc.title}. Ketuk untuk ${
            status === "selesai" ? "batalkan" : "tandai selesai"
          }`}
          className={`flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-l-xl px-3 text-left text-sm ${STATUS_STYLE[status]}`}
        >
          <span aria-hidden className="w-4 text-center">
            {STATUS_ICON[status]}
          </span>
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="truncate font-medium">{STATUS_LABEL[status]}</span>
            {hint && <span className="truncate text-xs opacity-80">{hint}</span>}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setOpenMenu(open ? null : menuId)}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={`Ubah status: ${doc.title}`}
          className={`min-h-11 w-9 rounded-r-xl border-l border-[var(--adm-line)] ${STATUS_STYLE[status]}`}
        >
          <span aria-hidden>▾</span>
        </button>
      </div>

      {open && (
        <>
          <button
            type="button"
            aria-label="Tutup menu"
            tabIndex={-1}
            className="fixed inset-0 z-10 cursor-default"
            onClick={() => setOpenMenu(null)}
          />
          <div
            role="menu"
            className="absolute right-0 top-full z-20 mt-1 w-52 overflow-hidden rounded-2xl border border-[var(--adm-line)] bg-[var(--adm-surface)] p-1 shadow-lg"
          >
            {(["belum", "proses", "selesai", "na"] as Status[]).map((s) => (
              <button
                key={s}
                type="button"
                role="menuitemradio"
                aria-checked={status === s}
                onClick={() => onSet(s)}
                className={`flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-sm ${
                  status === s ? "bg-[var(--adm-lilac)] font-medium" : ""
                }`}
              >
                <span aria-hidden className="w-4 text-center">
                  {STATUS_ICON[s]}
                </span>
                {STATUS_LABEL[s]}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ---- panel detail & dialog tambah ----------------------------------------

/** Bottom sheet di mobile, panel samping di desktop. */
function Sheet({
  label,
  onClose,
  children,
}: {
  label: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  return (
    <>
      <button
        type="button"
        aria-label="Tutup"
        tabIndex={-1}
        onClick={onClose}
        className="fixed inset-0 z-30 cursor-default bg-black/40"
      />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
        }}
        className="fixed inset-x-0 bottom-0 z-40 max-h-[90vh] overflow-y-auto rounded-t-3xl border border-[var(--adm-line)] bg-[var(--adm-surface)] p-5 text-[var(--adm-ink)] shadow-2xl outline-none sm:p-6 lg:inset-y-0 lg:left-auto lg:right-0 lg:max-h-none lg:w-[440px] lg:rounded-none lg:rounded-l-3xl"
      >
        {children}
      </div>
    </>
  );
}

function SheetHeader({
  title,
  onClose,
}: {
  title: ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div className="min-w-0 flex-1">{title}</div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup"
        className="min-h-11 min-w-11 rounded-full border border-[var(--adm-line)] text-lg"
      >
        <span aria-hidden>×</span>
      </button>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-[var(--adm-ink-soft)]">{label}</span>
      {children}
    </label>
  );
}

function DetailPanel({
  doc,
  view,
  statuses,
  profile,
  meta,
  today,
  onClose,
  onSetStatus,
  onMeta,
  onRename,
  onDelete,
}: {
  doc: AdminDocument;
  view: View;
  statuses: StatusMap;
  profile: AdminProfile;
  meta: DocMeta;
  today: string;
  onClose: () => void;
  onSetStatus: (s: Status) => void;
  onMeta: (patch: Partial<DocMeta>) => void;
  onRename: (title: string) => void;
  onDelete: () => void;
}) {
  const days = meta.deadline ? daysBetween(today, meta.deadline) : null;
  const status = viewStatus(doc, statuses, profile, view) ?? "belum";
  const locked = doc.conditionKey !== undefined && !profile[doc.conditionKey];

  // Rincian per pihak, hanya ditampilkan di tampilan "Semua" sebagai penjelasan status gabungan.
  const breakdown = (["cpp", "cpw"] as Party[])
    .map((party) => ({ party, s: cellStatus(doc, party, statuses, profile) }))
    .filter((x): x is { party: Party; s: Status } => x.s !== null);

  return (
    <Sheet label={`Detail dokumen: ${doc.title}`} onClose={onClose}>
      <SheetHeader
        onClose={onClose}
        title={
          doc.isCustom ? (
            <input
              value={doc.title}
              onChange={(e) => onRename(e.target.value)}
              onBlur={(e) => {
                if (!e.target.value.trim()) onRename("Dokumen tanpa nama");
              }}
              aria-label="Nama dokumen"
              maxLength={200}
              className={`${FIELD} text-lg font-semibold`}
            />
          ) : (
            <h2 className="text-lg font-semibold leading-snug">{doc.title}</h2>
          )
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <HandledBadge value={doc.handledAt} code={doc.formCode} />
        {doc.appliesTo !== "both" && (
          <span className="rounded-full bg-[var(--adm-butter)] px-2.5 py-0.5 text-xs font-medium">
            {APPLIES_LABEL[doc.appliesTo]}
          </span>
        )}
        {doc.isCustom && (
          <span className="rounded-full bg-[var(--adm-blush)] px-2.5 py-0.5 text-xs font-medium">
            Tambahan
          </span>
        )}
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[status]}`}>
          {STATUS_ICON[status]} {STATUS_LABEL[status]}
        </span>
      </div>

      <div className="space-y-4">
        {locked ? (
          <p className="rounded-xl bg-[var(--adm-bg)] p-3 text-sm text-[var(--adm-ink-soft)]">
            Dokumen ini tidak berlaku untuk kalian. Aktifkan di{" "}
            <strong>Profil administrasi</strong> jika ternyata dibutuhkan.
          </p>
        ) : (
          <Field label={view === "all" ? "Status (gabungan)" : `Status — ${VIEW_LABEL[view]}`}>
            <select
              value={status}
              onChange={(e) => onSetStatus(e.target.value as Status)}
              className={FIELD}
            >
              {(["belum", "proses", "selesai", "na"] as Status[]).map((opt) => (
                <option key={opt} value={opt}>
                  {STATUS_LABEL[opt]}
                </option>
              ))}
            </select>
            {view === "all" && (
              <span className="mt-1 block text-xs text-[var(--adm-ink-soft)]">
                Mengubah status di tampilan Semua mengubah keduanya sekaligus.
                {breakdown.length > 1 && (
                  <>
                    {" "}
                    Saat ini: {VIEW_LABEL.cpp} {STATUS_LABEL[breakdown[0].s]} ·{" "}
                    {VIEW_LABEL.cpw} {STATUS_LABEL[breakdown[1].s]}.
                  </>
                )}
              </span>
            )}
          </Field>
        )}

        <Field label="Tenggat">
          <input
            type="date"
            value={meta.deadline}
            onChange={(e) => onMeta({ deadline: e.target.value })}
            className={FIELD}
          />
          {days !== null && (
            <span
              className={`mt-1 block text-xs ${
                days < 0 && status !== "selesai"
                  ? "font-semibold text-[var(--adm-accent)]"
                  : "text-[var(--adm-ink-soft)]"
              }`}
            >
              {deadlineLabel(days)}
            </span>
          )}
        </Field>

        <Field label="PIC (yang mengurus)">
          <input
            type="text"
            value={meta.pic}
            onChange={(e) => onMeta({ pic: e.target.value })}
            placeholder="Mis. Ibu, Kak Rani"
            maxLength={80}
            className={FIELD}
          />
        </Field>

        <Field label="Catatan">
          <textarea
            value={meta.note}
            onChange={(e) => onMeta({ note: e.target.value })}
            placeholder="Mis. KTP bapak masih dibawa Ibu"
            maxLength={1000}
            rows={4}
            className={`${FIELD} py-2`}
          />
        </Field>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        {doc.isCustom ? (
          <button
            type="button"
            onClick={onDelete}
            className="min-h-11 rounded-xl border border-[var(--adm-accent)] px-4 text-sm font-medium text-[var(--adm-accent)]"
          >
            Hapus dokumen
          </button>
        ) : (
          <span className="text-xs text-[var(--adm-ink-soft)]">
            Dokumen bawaan tidak bisa dihapus, hanya ditandai Tidak berlaku.
          </span>
        )}
        <button
          type="button"
          onClick={onClose}
          className="min-h-11 rounded-xl bg-[var(--adm-ink)] px-5 text-sm font-medium text-[var(--adm-bg)]"
        >
          Selesai
        </button>
      </div>
    </Sheet>
  );
}

function NewDocDialog({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (
    input: Pick<AdminDocument, "title" | "group" | "handledAt" | "appliesTo">,
  ) => void;
}) {
  const [title, setTitle] = useState("");
  const [group, setGroup] = useState<GroupKey>("pendaftaran");
  const [handledAt, setHandledAt] = useState<HandledAt>("Mandiri");
  const [appliesTo, setAppliesTo] = useState<AdminDocument["appliesTo"]>("both");
  const trimmed = title.trim();

  return (
    <Sheet label="Tambah dokumen" onClose={onClose}>
      <SheetHeader
        onClose={onClose}
        title={<h2 className="text-lg font-semibold">Tambah dokumen</h2>}
      />
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!trimmed) return;
          onCreate({ title: trimmed, group, handledAt, appliesTo });
        }}
      >
        <Field label="Nama dokumen">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Mis. Surat keterangan domisili"
            maxLength={200}
            required
            className={FIELD}
          />
        </Field>
        <Field label="Kelompok">
          <select
            value={group}
            onChange={(e) => setGroup(e.target.value as GroupKey)}
            className={FIELD}
          >
            {GROUPS.map((g) => (
              <option key={g.key} value={g.key}>
                {g.title}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Diurus di">
          <select
            value={handledAt}
            onChange={(e) => setHandledAt(e.target.value as HandledAt)}
            className={FIELD}
          >
            {HANDLED_OPTIONS.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Muncul di tampilan">
          <select
            value={appliesTo}
            onChange={(e) => setAppliesTo(e.target.value as AdminDocument["appliesTo"])}
            className={FIELD}
          >
            {(Object.keys(APPLIES_LABEL) as AdminDocument["appliesTo"][]).map((k) => (
              <option key={k} value={k}>
                {APPLIES_LABEL[k]}
              </option>
            ))}
          </select>
        </Field>
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-xl border border-[var(--adm-line)] px-4 text-sm font-medium"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={!trimmed}
            className="min-h-11 rounded-xl bg-[var(--adm-ink)] px-5 text-sm font-medium text-[var(--adm-bg)] disabled:opacity-40"
          >
            Tambah
          </button>
        </div>
      </form>
    </Sheet>
  );
}
