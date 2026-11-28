"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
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
  PARTY_FULL,
  PARTY_LABEL,
  STATUS_LABEL,
  appliesToParty,
  cellStatus,
  computeProgress,
  daysBetween,
  deadlineLabel,
  initialStatuses,
  itemStatus,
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
} from "@/lib/administrasi/data";
import { clearState, loadState, saveState } from "@/lib/administrasi/storage";

const ME = MOCK_CONTEXT.me;
const PARTNER: Party = ME === "cpw" ? "cpp" : "cpw";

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

type StatusFilter = "all" | "belum" | "proses" | "selesai";
type PartyFilter = "all" | "me" | "partner";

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
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [partyFilter, setPartyFilter] = useState<PartyFilter>("all");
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

  const total = useMemo(
    () => computeProgress(docs, statuses, profile),
    [docs, statuses, profile],
  );
  const byParty = useMemo(
    () => ({
      cpp: computeProgress(docs, statuses, profile, "cpp"),
      cpw: computeProgress(docs, statuses, profile, "cpw"),
    }),
    [docs, statuses, profile],
  );

  const remainingDocs = docs.filter((d) => {
    const s = itemStatus(d, statuses, profile);
    return s !== "selesai" && s !== "na";
  });
  const ready = total.total > 0 && total.done === total.total;

  function setCell(docId: string, party: Party, status: Status) {
    setStatuses((prev) => ({
      ...prev,
      [docId]: { ...(prev[docId] ?? { cpp: "belum", cpw: "belum" }), [party]: status },
    }));
    setOpenMenu(null);
  }

  function markGroupDone(group: GroupKey) {
    setStatuses((prev) => {
      const next = { ...prev };
      for (const doc of docs) {
        if (doc.group !== group) continue;
        const cell = { ...(next[doc.id] ?? { cpp: "belum", cpw: "belum" }) };
        for (const party of ["cpp", "cpw"] as Party[]) {
          const s = cellStatus(doc, party, prev, profile);
          if (s !== null && s !== "na") cell[party] = "selesai";
        }
        next[doc.id] = cell;
      }
      return next;
    });
  }

  function updateMeta(id: string, patch: Partial<DocMeta>) {
    setMeta((prev) => ({ ...prev, [id]: { ...(prev[id] ?? EMPTY_META), ...patch } }));
  }

  function addDoc(input: Pick<AdminDocument, "title" | "group" | "handledAt" | "appliesTo">) {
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
        `Masih ada ${remainingDocs.length} dokumen yang belum selesai. Tetap tandai selesai?`,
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
  const filterParty: Party | undefined =
    partyFilter === "me" ? ME : partyFilter === "partner" ? PARTNER : undefined;
  const q = query.trim().toLowerCase();

  function isVisible(doc: AdminDocument): boolean {
    if (filterParty && !appliesToParty(doc, filterParty)) return false;
    if (statusFilter !== "all") {
      if (itemStatus(doc, statuses, profile, filterParty) !== statusFilter) return false;
    }
    if (q) {
      const hay = `${doc.title} ${doc.formCode ?? ""} ${doc.handledAt}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  const visibleCount = docs.filter(isVisible).length;

  // ---- langkah berikutnya: terlambat dulu, lalu berproses, lalu belum ----
  function isOverdue(doc: AdminDocument): boolean {
    const dl = meta[doc.id]?.deadline;
    return !!dl && daysBetween(today, dl) < 0;
  }
  const nextUp = [...remainingDocs]
    .sort((a, b) => {
      const rank = (d: AdminDocument) =>
        (isOverdue(d) ? 0 : 2) +
        (itemStatus(d, statuses, profile) === "proses" ? 0 : 1);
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
            Pantau dokumen nikah {PARTY_FULL.cpp} dan {PARTY_FULL.cpw} dari RT/RW
            sampai KUA. Ketuk kotak untuk menandai selesai, ketuk nama dokumen
            untuk detail.
          </p>
        </header>

        {/* Ringkasan */}
        <section
          aria-label="Ringkasan progress"
          className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]"
        >
          <div className="rounded-3xl border border-[var(--adm-line)] bg-[var(--adm-surface)] p-5 sm:p-6">
            <div className="flex flex-col items-center gap-5 sm:flex-row">
              <ProgressRing done={total.done} total={total.total} />
              <div className="w-full space-y-4">
                <PartyBar party="cpp" progress={byParty.cpp} isMe={ME === "cpp"} />
                <PartyBar party="cpw" progress={byParty.cpw} isMe={ME === "cpw"} />
              </div>
            </div>
            <ul className="mt-5 flex flex-wrap gap-2 text-sm">
              <Chip label="Selesai" value={total.done} status="selesai" />
              <Chip label="Berproses" value={total.proses} status="proses" />
              <Chip label="Belum" value={total.belum} status="belum" />
              <Chip label="Tidak berlaku" value={total.na} status="na" />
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
                  : `Belum siap — ${remainingDocs.length} dokumen lagi`}
              </p>
              <p className="mt-1 text-sm opacity-80">
                {ready
                  ? "Semua dokumen sudah beres. Saatnya daftar ke KUA."
                  : "Kartu ini berubah saat semua dokumen wajib selesai."}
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
                        {STATUS_ICON[itemStatus(d, statuses, profile)]}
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
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <Segmented
              label="Filter status"
              value={statusFilter}
              onChange={(v) => setStatusFilter(v as StatusFilter)}
              options={[
                ["all", "Semua"],
                ["belum", "Belum"],
                ["proses", "Berproses"],
                ["selesai", "Selesai"],
              ]}
            />
            <Segmented
              label="Filter pihak"
              value={partyFilter}
              onChange={(v) => setPartyFilter(v as PartyFilter)}
              options={[
                ["all", "Semua"],
                ["me", `Punya saya (${PARTY_LABEL[ME]})`],
                ["partner", `Pasangan (${PARTY_LABEL[PARTNER]})`],
              ]}
            />
          </div>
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
            const gp = groupProgress(docs, group.key, statuses, profile);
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
                      className="hidden grid-cols-[minmax(0,1fr)_110px_170px_170px] gap-3 border-b border-[var(--adm-line)] px-5 py-2 text-xs font-medium uppercase tracking-wide text-[var(--adm-ink-soft)] lg:grid"
                    >
                      <span>Dokumen</span>
                      <span>Diurus di</span>
                      <span>{PARTY_LABEL.cpp}</span>
                      <span>{PARTY_LABEL.cpw}</span>
                    </div>
                    <ul className="divide-y divide-[var(--adm-line)]">
                      {groupDocs.map((doc) => (
                        <li
                          key={doc.id}
                          className="grid gap-3 px-4 py-3 sm:px-5 lg:grid-cols-[minmax(0,1fr)_110px_170px_170px] lg:items-center"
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
                              status={itemStatus(doc, statuses, profile)}
                            />
                            <p className="mt-1 lg:hidden">
                              <HandledBadge value={doc.handledAt} code={doc.formCode} />
                            </p>
                          </div>
                          <div className="hidden lg:block">
                            <HandledBadge value={doc.handledAt} code={doc.formCode} />
                          </div>
                          <div className="grid grid-cols-2 gap-2 lg:contents">
                            {(["cpp", "cpw"] as Party[]).map((party) => (
                              <StatusCell
                                key={party}
                                doc={doc}
                                party={party}
                                status={cellStatus(doc, party, statuses, profile)}
                                isMe={party === ME}
                                lockedByProfile={
                                  doc.conditionKey !== undefined &&
                                  !profile[doc.conditionKey]
                                }
                                menuId={`${doc.id}:${party}`}
                                openMenu={openMenu}
                                setOpenMenu={setOpenMenu}
                                onSet={(s) => setCell(doc.id, party, s)}
                              />
                            ))}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            );
          })}
        </section>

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
          statuses={statuses}
          profile={profile}
          meta={meta[detailDoc.id] ?? EMPTY_META}
          today={today}
          onClose={() => setDetailId(null)}
          onSetCell={(party, s) => setCell(detailDoc.id, party, s)}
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
) {
  let done = 0;
  let total = 0;
  for (const doc of docs) {
    if (doc.group !== group) continue;
    for (const party of ["cpp", "cpw"] as Party[]) {
      const s = cellStatus(doc, party, statuses, profile);
      if (s === null || s === "na") continue;
      total += 1;
      if (s === "selesai") done += 1;
    }
  }
  return { done, total };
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
      aria-label={`${done} dari ${total} centang selesai`}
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

function PartyBar({
  party,
  progress,
  isMe,
}: {
  party: Party;
  progress: Progress;
  isMe: boolean;
}) {
  const pct = progress.total === 0 ? 0 : (progress.done / progress.total) * 100;
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between text-sm">
        <span className="font-medium">
          {PARTY_LABEL[party]}{" "}
          <span className="font-normal text-[var(--adm-ink-soft)]">
            {PARTY_FULL[party]}
            {isMe ? " (kamu)" : ""}
          </span>
        </span>
        <span className="text-[var(--adm-ink-soft)]">
          {progress.done}/{progress.total}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={`Progress ${PARTY_LABEL[party]}`}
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
      className="flex flex-wrap gap-1 rounded-2xl bg-[var(--adm-surface)] p-1 ring-1 ring-[var(--adm-line)]"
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
  party,
  status,
  isMe,
  lockedByProfile,
  menuId,
  openMenu,
  setOpenMenu,
  onSet,
}: {
  doc: AdminDocument;
  party: Party;
  status: Status | null;
  isMe: boolean;
  /** Item kondisional yang dimatikan lewat Profil Administrasi. */
  lockedByProfile: boolean;
  menuId: string;
  openMenu: string | null;
  setOpenMenu: (id: string | null) => void;
  onSet: (s: Status) => void;
}) {
  if (status === null) {
    return (
      <div
        className="flex min-h-11 items-center justify-center rounded-xl text-[var(--adm-ink-soft)]"
        aria-label={`${PARTY_LABEL[party]}: tidak berlaku untuk dokumen ini`}
      >
        <span aria-hidden>—</span>
        <span className="ml-2 text-xs lg:sr-only">{PARTY_LABEL[party]}</span>
      </div>
    );
  }

  const open = openMenu === menuId;
  const accent = isMe ? "ring-2 ring-[var(--adm-accent)]/60" : "";

  if (lockedByProfile) {
    return (
      <div
        className={`flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm ${STATUS_STYLE.na}`}
        title="Atur di Profil administrasi"
      >
        <span aria-hidden>{STATUS_ICON.na}</span>
        <span className="font-medium">{PARTY_LABEL[party]}</span>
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
      <div className={`flex rounded-xl ${accent}`}>
        <button
          type="button"
          onClick={() => onSet(status === "selesai" ? "belum" : "selesai")}
          aria-label={`${PARTY_LABEL[party]}, ${STATUS_LABEL[status]}: ${doc.title}. Ketuk untuk ${
            status === "selesai" ? "batalkan" : "tandai selesai"
          }`}
          className={`flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-l-xl px-3 text-left text-sm ${STATUS_STYLE[status]}`}
        >
          <span aria-hidden className="w-4 text-center">
            {STATUS_ICON[status]}
          </span>
          <span className="font-medium">{PARTY_LABEL[party]}</span>
          <span className="truncate text-xs">{STATUS_LABEL[status]}</span>
        </button>
        <button
          type="button"
          onClick={() => setOpenMenu(open ? null : menuId)}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={`Ubah status ${PARTY_LABEL[party]}: ${doc.title}`}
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
  statuses,
  profile,
  meta,
  today,
  onClose,
  onSetCell,
  onMeta,
  onRename,
  onDelete,
}: {
  doc: AdminDocument;
  statuses: StatusMap;
  profile: AdminProfile;
  meta: DocMeta;
  today: string;
  onClose: () => void;
  onSetCell: (party: Party, s: Status) => void;
  onMeta: (patch: Partial<DocMeta>) => void;
  onRename: (title: string) => void;
  onDelete: () => void;
}) {
  const days = meta.deadline ? daysBetween(today, meta.deadline) : null;
  const status = itemStatus(doc, statuses, profile);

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
        <span className="rounded-full bg-[var(--adm-butter)] px-2.5 py-0.5 text-xs font-medium">
          {APPLIES_LABEL[doc.appliesTo]}
        </span>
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
        <fieldset className="grid gap-3 sm:grid-cols-2">
          <legend className="mb-2 text-sm font-medium text-[var(--adm-ink-soft)]">
            Status
          </legend>
          {(["cpp", "cpw"] as Party[]).map((party) => {
            const s = cellStatus(doc, party, statuses, profile);
            if (s === null) {
              return (
                <p key={party} className="text-sm text-[var(--adm-ink-soft)]">
                  <strong>{PARTY_LABEL[party]}:</strong> tidak berlaku untuk dokumen ini.
                </p>
              );
            }
            if (doc.conditionKey && !profile[doc.conditionKey]) {
              return (
                <p key={party} className="text-sm text-[var(--adm-ink-soft)]">
                  <strong>{PARTY_LABEL[party]}:</strong> tidak berlaku. Aktifkan di
                  Profil administrasi.
                </p>
              );
            }
            return (
              <Field key={party} label={`${PARTY_LABEL[party]}${party === ME ? " (kamu)" : ""}`}>
                <select
                  value={s}
                  onChange={(e) => onSetCell(party, e.target.value as Status)}
                  className={FIELD}
                >
                  {(["belum", "proses", "selesai", "na"] as Status[]).map((opt) => (
                    <option key={opt} value={opt}>
                      {STATUS_LABEL[opt]}
                    </option>
                  ))}
                </select>
              </Field>
            );
          })}
        </fieldset>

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
        <Field label="Berlaku untuk">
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
