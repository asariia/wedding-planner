"use client";

import {
  Accordion,
  Anchor,
  Badge,
  Box,
  Button,
  Card,
  Collapse,
  Drawer,
  Group,
  Loader,
  Menu,
  Modal,
  Paper,
  Progress as ProgressBar,
  RingProgress,
  SegmentedControl,
  Select,
  SimpleGrid,
  Stack,
  Switch,
  Text,
  TextInput,
  Textarea,
  ThemeIcon,
  Title,
  UnstyledButton,
} from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import {
  IconAlertTriangle,
  IconCalendar,
  IconChecks,
  IconChevronDown,
  IconCircle,
  IconCircleCheck,
  IconCircleHalf2,
  IconClock,
  IconExternalLink,
  IconMinus,
  IconNote,
  IconPlus,
  IconSearch,
  IconUser,
} from "@tabler/icons-react";
import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  APPLIES_LABEL,
  CONDITIONS,
  DEFAULT_PROFILE,
  DOCUMENTS,
  EMPTY_META,
  GROUPS,
  HANDLED_OPTIONS,
  INITIAL_MILESTONES,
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
import { useSession } from "@/lib/auth";

// ---- tampilan status ---------------------------------------------------------

const STATUS_ICON: Record<Status, typeof IconCircle> = {
  belum: IconCircle,
  proses: IconCircleHalf2,
  selesai: IconCircleCheck,
  na: IconMinus,
};

const STATUS_COLOR: Record<Status, string> = {
  belum: "gray",
  proses: "yellow",
  selesai: "moss",
  na: "gray",
};

const STATUS_VARIANT: Record<Status, string> = {
  belum: "default",
  proses: "light",
  selesai: "light",
  na: "subtle",
};

const ALL_STATUSES: Status[] = ["belum", "proses", "selesai", "na"];

const PARTY_SHORT: Record<Party, string> = { cpp: "Pria", cpw: "Wanita" };
const VIEW_SHORT: Record<View, string> = { all: "Semua", cpp: "Pria", cpw: "Wanita" };

function StatusBadge({ status, size = "md" }: { status: Status; size?: "sm" | "md" | "lg" }) {
  const Icon = STATUS_ICON[status];
  return (
    <Badge
      size={size}
      color={STATUS_COLOR[status]}
      variant={status === "belum" || status === "na" ? "outline" : "light"}
      leftSection={<Icon size={12} stroke={2} />}
      style={status === "na" ? { borderStyle: "dashed" } : undefined}
    >
      {STATUS_LABEL[status]}
    </Badge>
  );
}

function HandledBadge({ value, code }: { value: string; code?: string }) {
  return (
    <Badge size="sm" variant="light" color="midnight" fw={500}>
      {code && <Text span fw={700} fz="inherit">{code} · </Text>}
      {value}
    </Badge>
  );
}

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

type ConfirmState = { message: string; confirmLabel: string; danger?: boolean; onConfirm: () => void } | null;

/**
 * Data tersimpan hanya ada di browser, jadi isi halaman baru dirender setelah
 * hidrasi. Dengan begitu HTML dari server dan klien tidak pernah berbeda.
 */
export default function AdministrasiView() {
  const hydrated = useSyncExternalStore(subscribeNoop, () => true, () => false);
  if (!hydrated) {
    return (
      <Box p={{ base: "md", sm: "xl" }}>
        <Title order={1} fz={{ base: 30, sm: 40 }} fw={300} lts="-0.01em">Administrasi</Title>
        <Group gap="xs" mt="sm" c="dimmed">
          <Loader size="xs" color="moss" />
          <Text fz="sm">Memuat data…</Text>
        </Group>
      </Box>
    );
  }
  return <AdministrasiContent />;
}

function AdministrasiContent() {
  const session = useSession();
  // Tab "kamu" mengikuti akun yang login: pria → CPP, wanita → CPW.
  const me: Party = session?.role === "pria" ? "cpp" : "cpw";

  const [saved] = useState(loadState);
  const [today] = useState(todayISO);
  const [customDocs, setCustomDocs] = useState<AdminDocument[]>(() => saved?.customDocs ?? []);
  const [statuses, setStatuses] = useState<StatusMap>(() => saved?.statuses ?? initialStatuses());
  const [meta, setMeta] = useState<MetaMap>(() => saved?.meta ?? {});
  const [profile, setProfile] = useState<AdminProfile>(() => saved?.profile ?? DEFAULT_PROFILE);
  const [milestones, setMilestones] = useState<Milestone[]>(() => saved?.milestones ?? INITIAL_MILESTONES);
  const [view, setView] = useState<View>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [detailId, setDetailId] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmState>(null);

  const docs = useMemo(() => [...DOCUMENTS, ...customDocs], [customDocs]);

  useEffect(() => {
    saveState({ statuses, profile, milestones, customDocs, meta });
  }, [statuses, profile, milestones, customDocs, meta]);

  function resetAll() {
    setConfirm({
      message: "Reset semua status, profil, dokumen tambahan, dan catatan administrasi?",
      confirmLabel: "Reset semua",
      danger: true,
      onConfirm: () => {
        clearState();
        setCustomDocs([]);
        setStatuses(initialStatuses());
        setMeta({});
        setProfile(DEFAULT_PROFILE);
        setMilestones(INITIAL_MILESTONES);
        setDetailId(null);
      },
    });
  }

  // Progress tiap tampilan (untuk label tab) dan untuk tampilan yang aktif.
  const progressByView = useMemo(
    () => Object.fromEntries(VIEWS.map((v) => [v, computeProgress(docs, statuses, profile, v)])) as Record<View, Progress>,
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
    const apply = () => setMilestones((prev) => prev.map((m) => (m.key === key ? { ...m, status } : m)));
    if (key === "daftar-kua" && status === "selesai" && !ready) {
      setConfirm({
        message: `Masih ada ${remainingOverall} dokumen yang belum selesai. Tetap tandai selesai?`,
        confirmLabel: "Tetap tandai selesai",
        onConfirm: apply,
      });
      return;
    }
    apply();
  }

  function setMilestoneDate(key: Milestone["key"], date: string) {
    setMilestones((prev) => prev.map((m) => (m.key === key ? { ...m, date } : m)));
  }

  // ---- filter -----------------------------------------------------------
  const q = query.trim().toLowerCase();

  function isVisible(doc: AdminDocument): boolean {
    const s = statusOf(doc);
    if (s === null) return false; // dokumen tidak berlaku untuk pihak di tab ini
    if (statusFilter !== "all" && !matchesStatus(doc, statuses, profile, view, statusFilter)) return false;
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
      const rank = (d: AdminDocument) => (isOverdue(d) ? 0 : 2) + (statusOf(d) === "proses" ? 0 : 1);
      return rank(a) - rank(b);
    })
    .slice(0, 2);

  const detailDoc = detailId ? docs.find((d) => d.id === detailId) : undefined;
  const pct = progress.total === 0 ? 0 : Math.round((progress.done / progress.total) * 100);

  return (
    <Box p={{ base: "md", sm: "xl" }} maw={1180}>
      <Stack gap="lg">
        <div>
          <Text className="eyebrow">Persiapan dokumen nikah</Text>
          <Title order={1} fz={{ base: 30, sm: 40 }} fw={300} lts="-0.01em">Administrasi</Title>
          <Text c="dimmed" mt={4} maw={680}>
            Pantau dokumen nikah dari RT/RW sampai KUA. Pilih <b>Semua</b> untuk gabungan, atau lihat per calon
            pengantin. Ketuk status untuk menandai selesai, ketuk nama dokumen untuk detail.
          </Text>
        </div>

        <ViewTabs view={view} onChange={setView} progressByView={progressByView} me={me} />

        {/* Ringkasan */}
        <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="md" component="section" aria-label="Ringkasan progress">
          <Card>
            <Group gap="lg" wrap="nowrap" align="center" className="adm-summary">
              <RingProgress
                size={136}
                thickness={12}
                roundCaps={pct > 0}
                rootColor="beige.3"
                sections={[{ value: pct, color: "moss" }]}
                aria-label={`${progress.done} dari ${progress.total} dokumen selesai`}
                label={
                  <Stack gap={0} align="center">
                    <Text fz={26} fw={700} ff="heading" c="forest.8" lh={1.1}>{pct}%</Text>
                    <Text fz="xs" c="dimmed">{progress.done} / {progress.total}</Text>
                  </Stack>
                }
              />
              <Stack gap={6} style={{ flex: 1, minWidth: 0 }}>
                <Text fz="sm" c="dimmed" fw={500}>{viewHint(view, progressByView)}</Text>
                <Text fz="lg" fw={600} ff="heading" c="forest.8">{progress.done} dari {progress.total} dokumen selesai</Text>
                <Text fz="sm" c="dimmed">
                  {progress.total - progress.done === 0 ? "Semua beres." : `${progress.total - progress.done} lagi untuk diselesaikan.`}
                </Text>
                <ProgressBar value={pct} color="moss" size="md" radius="xl" aria-label={`Progress ${VIEW_LABEL[view]}`} transitionDuration={400} />
              </Stack>
            </Group>
            <Group gap="xs" mt="md">
              <CountBadge label="Selesai" value={progress.done} status="selesai" />
              <CountBadge label="Berproses" value={progress.proses} status="proses" />
              <CountBadge label="Belum" value={progress.belum} status="belum" />
              <CountBadge label="Tidak berlaku" value={progress.na} status="na" />
            </Group>
          </Card>

          <Stack gap="md">
            <Paper p="lg" bg={ready ? "beige.2" : "rosy.0"} className={ready ? "adm-pop" : undefined} role="status">
              <Group gap="md" wrap="nowrap" align="flex-start">
                <ThemeIcon size={44} radius="md" color={ready ? "forest" : "rosy"} variant="light">
                  {ready ? <IconChecks size={24} /> : <IconClock size={24} />}
                </ThemeIcon>
                <div>
                  <Text fz="sm" fw={500} c="forest.8" opacity={0.8}>Siap daftar KUA</Text>
                  <Text fz="xl" fw={600} ff="heading" c="forest.8">
                    {ready ? "Siap daftar! 🎉" : `Belum siap, ${remainingOverall} dokumen lagi`}
                  </Text>
                  <Text fz="sm" c="forest.8" opacity={0.8}>
                    {ready
                      ? "Semua dokumen sudah beres. Saatnya daftar ke KUA."
                      : "Dihitung dari gabungan kedua calon pengantin, apa pun tab yang dibuka."}
                  </Text>
                </div>
              </Group>
            </Paper>

            {nextUp.length > 0 && (
              <Card>
                <Text fz="sm" fw={600} c="dimmed" mb="xs">Langkah berikutnya</Text>
                <Stack gap="xs">
                  {nextUp.map((d) => {
                    const Icon = STATUS_ICON[statusOf(d) ?? "belum"];
                    return (
                      <Group key={d.id} gap="xs" wrap="nowrap" align="flex-start">
                        <Icon size={16} style={{ marginTop: 3, flex: "none" }} color="var(--mantine-color-moss-7)" />
                        <div style={{ minWidth: 0 }}>
                          <Anchor component="button" type="button" fz="sm" c="forest.8" fw={500} ta="left" onClick={() => setDetailId(d.id)}>
                            {d.title}
                          </Anchor>{" "}
                          <HandledBadge value={d.handledAt} code={d.formCode} />
                          {isOverdue(d) && (
                            <Text span fz="sm" c="red.8" fw={600} ml={4}>· {deadlineLabel(daysBetween(today, meta[d.id].deadline))}</Text>
                          )}
                        </div>
                      </Group>
                    );
                  })}
                </Stack>
              </Card>
            )}
          </Stack>
        </SimpleGrid>

        {/* Profil administrasi */}
        <Accordion variant="separated" radius="lg" className="adm-profile">
          <Accordion.Item value="profil">
            <Accordion.Control>
              <Text fw={600} c="forest.8">
                Profil administrasi{" "}
                <Text span fz="sm" fw={400} c="dimmed">· atur dokumen yang berlaku untuk kalian</Text>
              </Text>
            </Accordion.Control>
            <Accordion.Panel>
              <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
                {CONDITIONS.map((c) => (
                  <Paper key={c.key} p="md" radius="md" bg="beige.1">
                    <Switch
                      checked={profile[c.key]}
                      onChange={(e) => {
                        const v = e.currentTarget.checked;
                        setProfile((p) => ({ ...p, [c.key as ConditionKey]: v }));
                      }}
                      label={c.question}
                      description={c.affects}
                      labelPosition="left"
                      color="moss"
                      size="md"
                      styles={{ body: { justifyContent: "space-between" }, labelWrapper: { flex: 1 }, label: { fontWeight: 500 } }}
                    />
                  </Paper>
                ))}
              </SimpleGrid>
            </Accordion.Panel>
          </Accordion.Item>
        </Accordion>

        {/* Toolbar */}
        <Stack gap="sm" component="section" aria-label="Filter">
          <Box style={{ overflowX: "auto" }}>
            <SegmentedControl
              value={statusFilter}
              onChange={(v) => setStatusFilter(v as StatusFilter)}
              aria-label="Filter status"
              radius="md"
              color="forest"
              data={[
                { value: "all", label: "Semua status" },
                { value: "belum", label: "Belum" },
                { value: "proses", label: "Berproses" },
                { value: "selesai", label: "Selesai" },
              ]}
            />
          </Box>
          <Group gap="sm" wrap="wrap">
            <TextInput
              type="search"
              value={query}
              onChange={(e) => setQuery(e.currentTarget.value)}
              placeholder="Cari dokumen, mis. KTP atau N1"
              aria-label="Cari dokumen"
              leftSection={<IconSearch size={16} />}
              size="md"
              style={{ flex: "1 1 260px" }}
            />
            <Button size="md" leftSection={<IconPlus size={18} />} onClick={() => setNewOpen(true)} style={{ flex: "0 0 auto" }}>
              Tambah dokumen
            </Button>
          </Group>
        </Stack>

        {/* Daftar dokumen */}
        <Stack gap="md" component="section" aria-label="Daftar dokumen">
          {visibleCount === 0 && (
            <Paper p="xl" ta="center" c="dimmed" bg="transparent" withBorder style={{ borderStyle: "dashed" }}>
              {statusFilter === "belum" || statusFilter === "proses"
                ? "Tidak ada dokumen di filter ini. Semua sudah selesai 🎉"
                : "Tidak ada dokumen yang cocok dengan filter."}
            </Paper>
          )}

          {GROUPS.map((group) => {
            const groupDocs = docs.filter((d) => d.group === group.key && isVisible(d));
            if (groupDocs.length === 0) return null;
            const gp = groupProgress(docs, group.key, statuses, profile, view);
            const isCollapsed = collapsed[group.key] ?? false;
            return (
              <Card key={group.key} p={0}>
                <Group justify="space-between" gap="xs" px={{ base: "md", sm: "lg" }} py="sm" bg="beige.1" wrap="wrap">
                  <UnstyledButton
                    onClick={() => setCollapsed((c) => ({ ...c, [group.key]: !isCollapsed }))}
                    aria-expanded={!isCollapsed}
                    mih={44}
                    className="adm-group-toggle"
                  >
                    <Group gap="sm" wrap="nowrap">
                      <IconChevronDown size={18} className="adm-chevron" data-collapsed={isCollapsed || undefined} />
                      <div>
                        <Text fw={600} ff="heading" c="forest.8">{group.title}</Text>
                        <Text fz="xs" c="dimmed">{group.hint} · {gp.done}/{gp.total} selesai</Text>
                      </div>
                    </Group>
                  </UnstyledButton>
                  {gp.total > gp.done && (
                    <Button variant="default" size="xs" radius="xl" leftSection={<IconChecks size={14} />} onClick={() => markGroupDone(group.key)}>
                      Tandai semua selesai
                    </Button>
                  )}
                </Group>

                <Collapse expanded={!isCollapsed}>
                  <div className="adm-row adm-head" aria-hidden>
                    <span>Dokumen</span>
                    <span>Diurus di</span>
                    <span>Status</span>
                  </div>
                  {groupDocs.map((doc) => {
                    const s = statusOf(doc) ?? "belum";
                    return (
                      <div key={doc.id} className="adm-row">
                        <div style={{ minWidth: 0 }}>
                          <Anchor
                            component="button"
                            type="button"
                            onClick={() => setDetailId(doc.id)}
                            aria-label={`Buka detail: ${doc.title}`}
                            c="forest.8"
                            fw={500}
                            ta="left"
                            mih={32}
                          >
                            {doc.title}
                          </Anchor>
                          <DocMetaLine doc={doc} meta={meta[doc.id]} today={today} status={s} />
                          <Box mt={4} hiddenFrom="lg">
                            <HandledBadge value={doc.handledAt} code={doc.formCode} />
                          </Box>
                        </div>
                        <Box visibleFrom="lg">
                          <HandledBadge value={doc.handledAt} code={doc.formCode} />
                        </Box>
                        <StatusCell
                          doc={doc}
                          status={s}
                          hint={view === "all" ? mixedHint(doc, statuses, profile) : undefined}
                          lockedByProfile={doc.conditionKey !== undefined && !profile[doc.conditionKey]}
                          onSet={(next) => setStatus(doc, next)}
                        />
                      </div>
                    );
                  })}
                </Collapse>
              </Card>
            );
          })}
        </Stack>

        {/* Milestone */}
        <Stack gap="sm" component="section" aria-label="Pendaftaran KUA">
          <Title order={2} fz="lg">Daftar ke KUA &amp; Bimbingan Pranikah</Title>
          <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
            {milestones.map((m) => (
              <Card key={m.key}>
                <Group justify="space-between" align="flex-start" wrap="nowrap" gap="sm">
                  <div>
                    <Title order={3} fz="md">{m.title}</Title>
                    <Text fz="sm" c="dimmed" mt={4}>{m.description}</Text>
                  </div>
                  <StatusBadge status={m.status} />
                </Group>
                <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm" mt="md">
                  <Select
                    label="Status"
                    value={m.status}
                    onChange={(v) => v && setMilestoneStatus(m.key, v as MilestoneStatus)}
                    allowDeselect={false}
                    data={[
                      { value: "belum", label: "Belum Mulai" },
                      { value: "proses", label: "Sedang Berproses" },
                      { value: "selesai", label: "Selesai" },
                    ]}
                  />
                  <TextInput
                    label="Tanggal"
                    type="date"
                    value={m.date}
                    onChange={(e) => setMilestoneDate(m.key, e.currentTarget.value)}
                    leftSection={<IconCalendar size={16} />}
                  />
                </SimpleGrid>
              </Card>
            ))}
          </SimpleGrid>
        </Stack>

        <Stack gap="xs" pb="xl" fz="sm" c="dimmed">
          <Text fz="sm"><b>Keterangan:</b> N1, N2, N3, N4, N6, N10 diurus di Kantor Kelurahan.</Text>
          <Group gap="sm">
            <Button
              component="a"
              href="https://simkah4.kemenag.go.id/"
              target="_blank"
              rel="noopener noreferrer"
              variant="default"
              radius="xl"
              rightSection={<IconExternalLink size={16} />}
            >
              Buka SIMKAH
            </Button>
          </Group>
          <Text fz="sm">
            Data tersimpan otomatis di browser ini.{" "}
            <Anchor component="button" type="button" fz="sm" c="red.8" onClick={resetAll}>Reset semua</Anchor>
          </Text>
        </Stack>
      </Stack>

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
          onDelete={() =>
            setConfirm({
              message: `Hapus dokumen "${detailDoc.title}"?`,
              confirmLabel: "Hapus",
              danger: true,
              onConfirm: () => deleteDoc(detailDoc.id),
            })
          }
        />
      )}

      <NewDocDialog opened={newOpen} onClose={() => setNewOpen(false)} onCreate={addDoc} />

      <Modal opened={confirm !== null} onClose={() => setConfirm(null)} title={<Text fw={600} ff="heading">Yakin?</Text>} size="sm" zIndex={400}>
        <Text fz="sm">{confirm?.message}</Text>
        <Group justify="flex-end" mt="lg" gap="sm">
          <Button variant="default" onClick={() => setConfirm(null)}>Batal</Button>
          <Button
            color={confirm?.danger ? "red" : "forest"}
            onClick={() => {
              confirm?.onConfirm();
              setConfirm(null);
            }}
          >
            {confirm?.confirmLabel}
          </Button>
        </Group>
      </Modal>
    </Box>
  );
}

// ---- komponen kecil -------------------------------------------------------

function groupProgress(docs: AdminDocument[], group: GroupKey, statuses: StatusMap, profile: AdminProfile, view: View) {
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
function mixedHint(doc: AdminDocument, statuses: StatusMap, profile: AdminProfile): string | undefined {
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
  me,
}: {
  view: View;
  onChange: (v: View) => void;
  progressByView: Record<View, Progress>;
  me: Party;
}) {
  return (
    <SegmentedControl
      fullWidth
      value={view}
      onChange={(v) => onChange(v as View)}
      aria-label="Tampilan dokumen"
      radius="lg"
      size="md"
      color="forest"
      transitionDuration={350}
      className="adm-views"
      data={VIEWS.map((v) => {
        const p = progressByView[v];
        return {
          value: v,
          label: (
            <Stack gap={0} align="flex-start" py={4} px={4}>
              <Text fz="sm" fw={600} c="inherit" lh={1.3}>
                <Box component="span" visibleFrom="sm">{VIEW_LABEL[v]}</Box>
                <Box component="span" hiddenFrom="sm">{VIEW_SHORT[v]}</Box>
                {v === me && <Text span fz="xs" fw={400} opacity={0.75}> · kamu</Text>}
              </Text>
              <Text fz="xs" c="inherit" opacity={0.75} lh={1.3}>
                {p.done}/{p.total} selesai
                {v === "all" && <Box component="span" visibleFrom="sm"> · gabungan keduanya</Box>}
              </Text>
            </Stack>
          ),
        };
      })}
    />
  );
}

function DocMetaLine({ doc, meta, today, status }: { doc: AdminDocument; meta: DocMeta | undefined; today: string; status: Status }) {
  const days = meta?.deadline ? daysBetween(today, meta.deadline) : null;
  const overdue = days !== null && days < 0 && status !== "selesai" && status !== "na";
  const hasAny = doc.isCustom || days !== null || meta?.pic || meta?.note;
  if (!hasAny) return null;
  return (
    <Group gap="sm" mt={4} fz="xs" c="dimmed" wrap="wrap">
      {doc.isCustom && <Badge size="xs" color="rosy" variant="light">Tambahan</Badge>}
      {days !== null && (
        <Group gap={4} c={overdue ? "red.8" : undefined} fw={overdue ? 600 : undefined} wrap="nowrap">
          {overdue ? <IconAlertTriangle size={13} /> : <IconClock size={13} />}
          <span>{status === "selesai" ? "Tenggat " + meta?.deadline : deadlineLabel(days)}</span>
        </Group>
      )}
      {meta?.pic && (
        <Group gap={4} wrap="nowrap">
          <IconUser size={13} />
          <span>{meta.pic}</span>
        </Group>
      )}
      {meta?.note && (
        <Group gap={4} wrap="nowrap">
          <IconNote size={13} />
          <span>Ada catatan</span>
        </Group>
      )}
    </Group>
  );
}

function CountBadge({ label, value, status }: { label: string; value: number; status: Status }) {
  const Icon = STATUS_ICON[status];
  return (
    <Badge
      size="lg"
      color={STATUS_COLOR[status]}
      variant={status === "belum" || status === "na" ? "outline" : "light"}
      leftSection={<Icon size={14} />}
      fw={500}
      style={status === "na" ? { borderStyle: "dashed" } : undefined}
    >
      {label} <b>{value}</b>
    </Badge>
  );
}

function StatusCell({
  doc,
  status,
  hint,
  lockedByProfile,
  onSet,
}: {
  doc: AdminDocument;
  status: Status;
  /** Keterangan kecil di bawah status (tab Semua, saat baru satu pihak selesai). */
  hint?: string;
  /** Item kondisional yang dimatikan lewat Profil Administrasi. */
  lockedByProfile: boolean;
  onSet: (s: Status) => void;
}) {
  if (lockedByProfile) {
    return (
      <Paper px="sm" py={10} radius="md" withBorder bg="transparent" style={{ borderStyle: "dashed" }} title="Atur di Profil administrasi">
        <Group gap="xs" c="dimmed" fz="xs" wrap="nowrap">
          <IconMinus size={14} />
          <span>Tidak berlaku</span>
        </Group>
      </Paper>
    );
  }

  const Icon = STATUS_ICON[status];
  return (
    <Button.Group className="adm-status">
      <Button
        variant={STATUS_VARIANT[status]}
        color={STATUS_COLOR[status]}
        onClick={() => onSet(status === "selesai" ? "belum" : "selesai")}
        aria-label={`${STATUS_LABEL[status]}${hint ? ` (${hint})` : ""}: ${doc.title}. Ketuk untuk ${status === "selesai" ? "batalkan" : "tandai selesai"}`}
        leftSection={<Icon size={16} />}
        justify="flex-start"
        h={44}
        style={{ flex: 1, minWidth: 0 }}
        c={status === "proses" ? "yellow.9" : status === "selesai" ? "moss.9" : undefined}
      >
        <Stack gap={0} align="flex-start" style={{ minWidth: 0 }}>
          <Text fz="sm" fw={600} c="inherit" truncate lh={1.2}>{STATUS_LABEL[status]}</Text>
          {hint && <Text fz={11} c="inherit" opacity={0.8} lh={1.2} truncate>{hint}</Text>}
        </Stack>
      </Button>
      <Menu position="bottom-end" width={210} shadow="md" radius="md">
        <Menu.Target>
          <Button
            variant={STATUS_VARIANT[status]}
            color={STATUS_COLOR[status]}
            px={10}
            h={44}
            aria-label={`Ubah status: ${doc.title}`}
            c={status === "proses" ? "yellow.9" : status === "selesai" ? "moss.9" : undefined}
          >
            <IconChevronDown size={16} />
          </Button>
        </Menu.Target>
        <Menu.Dropdown>
          {ALL_STATUSES.map((s) => {
            const SIcon = STATUS_ICON[s];
            return (
              <Menu.Item
                key={s}
                role="menuitemradio"
                aria-checked={status === s}
                leftSection={<SIcon size={16} />}
                onClick={() => onSet(s)}
                bg={status === s ? "moss.0" : undefined}
                fw={status === s ? 600 : undefined}
              >
                {STATUS_LABEL[s]}
              </Menu.Item>
            );
          })}
        </Menu.Dropdown>
      </Menu>
    </Button.Group>
  );
}

// ---- panel detail & dialog tambah ----------------------------------------

/** Bottom sheet di HP, panel samping di desktop. */
function Sheet({ title, onClose, opened = true, children }: { title: ReactNode; onClose: () => void; opened?: boolean; children: ReactNode }) {
  const desktop = useMediaQuery("(min-width: 62em)");
  return (
    <Drawer
      opened={opened}
      onClose={onClose}
      position={desktop ? "right" : "bottom"}
      size={desktop ? 460 : "90%"}
      radius={desktop ? 0 : "lg"}
      title={title}
      zIndex={300}
      styles={{ title: { flex: 1, minWidth: 0, marginRight: 12 } }}
    >
      {children}
    </Drawer>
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
    <Sheet
      onClose={onClose}
      title={
        doc.isCustom ? (
          <TextInput
            value={doc.title}
            onChange={(e) => onRename(e.currentTarget.value)}
            onBlur={(e) => {
              if (!e.currentTarget.value.trim()) onRename("Dokumen tanpa nama");
            }}
            aria-label="Nama dokumen"
            maxLength={200}
            size="md"
            styles={{ input: { fontWeight: 600, fontFamily: "var(--font-poppins)" } }}
          />
        ) : (
          <Text fw={600} fz="lg" ff="heading" c="forest.8" lh={1.35}>{doc.title}</Text>
        )
      }
    >
      <Stack gap="lg">
        <Group gap="xs">
          <HandledBadge value={doc.handledAt} code={doc.formCode} />
          {doc.appliesTo !== "both" && <Badge size="sm" variant="light" color="yellow">{APPLIES_LABEL[doc.appliesTo]}</Badge>}
          {doc.isCustom && <Badge size="sm" variant="light" color="rosy">Tambahan</Badge>}
          <StatusBadge status={status} size="sm" />
        </Group>

        {locked ? (
          <Paper p="sm" radius="md" bg="beige.1">
            <Text fz="sm" c="dimmed">
              Dokumen ini tidak berlaku untuk kalian. Aktifkan di <b>Profil administrasi</b> jika ternyata dibutuhkan.
            </Text>
          </Paper>
        ) : (
          <Select
            label={view === "all" ? "Status (gabungan)" : `Status · ${VIEW_LABEL[view]}`}
            value={status}
            onChange={(v) => v && onSetStatus(v as Status)}
            allowDeselect={false}
            comboboxProps={{ zIndex: 350 }}
            data={ALL_STATUSES.map((s) => ({ value: s, label: STATUS_LABEL[s] }))}
            description={
              view === "all"
                ? `Mengubah status di tampilan Semua mengubah keduanya sekaligus.${
                    breakdown.length > 1
                      ? ` Saat ini: ${VIEW_LABEL.cpp} ${STATUS_LABEL[breakdown[0].s]} · ${VIEW_LABEL.cpw} ${STATUS_LABEL[breakdown[1].s]}.`
                      : ""
                  }`
                : undefined
            }
            inputWrapperOrder={["label", "input", "description"]}
          />
        )}

        <TextInput
          label="Tenggat"
          type="date"
          value={meta.deadline}
          onChange={(e) => onMeta({ deadline: e.currentTarget.value })}
          leftSection={<IconCalendar size={16} />}
          description={
            days !== null ? (
              <Text span fz="xs" c={days < 0 && status !== "selesai" ? "red.8" : "dimmed"} fw={days < 0 && status !== "selesai" ? 600 : 400}>
                {deadlineLabel(days)}
              </Text>
            ) : undefined
          }
          inputWrapperOrder={["label", "input", "description"]}
        />

        <TextInput
          label="PIC (yang mengurus)"
          value={meta.pic}
          onChange={(e) => onMeta({ pic: e.currentTarget.value })}
          placeholder="Mis. Ibu, Kak Rani"
          maxLength={80}
          leftSection={<IconUser size={16} />}
        />

        <Textarea
          label="Catatan"
          value={meta.note}
          onChange={(e) => onMeta({ note: e.currentTarget.value })}
          placeholder="Mis. KTP bapak masih dibawa Ibu"
          maxLength={1000}
          autosize
          minRows={4}
        />

        <Group justify="space-between" gap="sm" mt="sm">
          {doc.isCustom ? (
            <Button variant="outline" color="red" onClick={onDelete}>Hapus dokumen</Button>
          ) : (
            <Text fz="xs" c="dimmed" maw={240}>Dokumen bawaan tidak bisa dihapus, hanya ditandai Tidak berlaku.</Text>
          )}
          <Button onClick={onClose}>Selesai</Button>
        </Group>
      </Stack>
    </Sheet>
  );
}

function NewDocDialog({
  opened,
  onClose,
  onCreate,
}: {
  opened: boolean;
  onClose: () => void;
  onCreate: (input: Pick<AdminDocument, "title" | "group" | "handledAt" | "appliesTo">) => void;
}) {
  const [title, setTitle] = useState("");
  const [group, setGroup] = useState<GroupKey>("pendaftaran");
  const [handledAt, setHandledAt] = useState<HandledAt>("Mandiri");
  const [appliesTo, setAppliesTo] = useState<AdminDocument["appliesTo"]>("both");
  const trimmed = title.trim();

  function close() {
    setTitle("");
    onClose();
  }

  return (
    <Sheet opened={opened} onClose={close} title={<Text fw={600} fz="lg" ff="heading" c="forest.8">Tambah dokumen</Text>}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!trimmed) return;
          onCreate({ title: trimmed, group, handledAt, appliesTo });
          setTitle("");
        }}
      >
        <Stack gap="md">
          <TextInput
            label="Nama dokumen"
            value={title}
            onChange={(e) => setTitle(e.currentTarget.value)}
            placeholder="Mis. Surat keterangan domisili"
            maxLength={200}
            required
            data-autofocus
          />
          <Select
            label="Kelompok"
            value={group}
            onChange={(v) => v && setGroup(v as GroupKey)}
            allowDeselect={false}
            comboboxProps={{ zIndex: 350 }}
            data={GROUPS.map((g) => ({ value: g.key, label: g.title }))}
          />
          <Select
            label="Diurus di"
            value={handledAt}
            onChange={(v) => v && setHandledAt(v as HandledAt)}
            allowDeselect={false}
            comboboxProps={{ zIndex: 350 }}
            data={HANDLED_OPTIONS}
          />
          <Select
            label="Muncul di tampilan"
            value={appliesTo}
            onChange={(v) => v && setAppliesTo(v as AdminDocument["appliesTo"])}
            allowDeselect={false}
            comboboxProps={{ zIndex: 350 }}
            data={(Object.keys(APPLIES_LABEL) as AdminDocument["appliesTo"][]).map((k) => ({ value: k, label: APPLIES_LABEL[k] }))}
          />
          <Group justify="flex-end" gap="sm" mt="xs">
            <Button variant="default" onClick={close}>Batal</Button>
            <Button type="submit" disabled={!trimmed}>Tambah</Button>
          </Group>
        </Stack>
      </form>
    </Sheet>
  );
}

