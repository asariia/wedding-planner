"use client";

import "@mantine/core/styles.css";
import "./checklist.css";

import {
  Accordion,
  ActionIcon,
  Badge,
  Box,
  Button,
  Center,
  Checkbox,
  Divider,
  Group,
  MantineProvider,
  Menu,
  Modal,
  Paper,
  Progress,
  RingProgress,
  SegmentedControl,
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Textarea,
  Title,
  UnstyledButton,
  createTheme,
} from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { Instrument_Serif } from "next/font/google";
import { useRef, useState, useSyncExternalStore } from "react";
import {
  DONE,
  STATUSES,
  daysUntil,
  formatDate,
  initialCategories,
  sampleItems,
  startOfToday,
  type Category,
  type Item,
  type Reference,
  type Status,
} from "./data";

const display = Instrument_Serif({ subsets: ["latin"], weight: "400" });
// Judul modal sudah dibungkus <h2> oleh Mantine, jadi cukup span bergaya (bukan <Title>) supaya tidak ada h3 di dalam h2.
const modalTitle = { fontFamily: `${display.style.fontFamily}, Georgia, serif`, fontSize: 26 } as const;

const theme = createTheme({
  primaryColor: "rose",
  primaryShade: { light: 6, dark: 4 },
  defaultRadius: "md",
  fontFamily: "var(--font-geist-sans), system-ui, sans-serif",
  headings: { fontFamily: `${display.style.fontFamily}, Georgia, serif`, fontWeight: "400" },
  components: {
    Badge: Badge.extend({ defaultProps: { tt: "none", fw: 600 } }),
  },
  colors: {
    rose: ["#fdf0f2", "#f6d9dc", "#eebbc2", "#e49aa6", "#d97a8a", "#cb5f72", "#b5485a", "#9a3a4a", "#7a2f3b", "#5c222c"],
  },
});

const STATUS_COLOR: Record<Status, string> = {
  "Belum Mulai": "gray",
  "Cari Referensi": "violet",
  "Hubungi Vendor": "yellow",
  "On Progress": "pink",
  Selesai: "green",
};

type View = "list" | "card";
type Filter = "all" | "late" | Status;
type NewItem = Omit<Item, "id">;

const VIEW_KEY = "wp-checklist-view";
const noopSubscribe = () => () => {};
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

function loadView(): View {
  try {
    return localStorage.getItem(VIEW_KEY) === "card" ? "card" : "list";
  } catch {
    return "list";
  }
}

const href = (url: string) => (/^https?:\/\//.test(url) ? url : `https://${url}`);
const isLate = (it: Item, today: Date) => it.status !== DONE && !!it.deadline && daysUntil(it.deadline, today) < 0;

/* ---------- ikon (SVG kecil, tanpa dependensi) ---------- */

const svgProps = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;
const IconList = () => <svg {...svgProps}><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /></svg>;
const IconBoard = () => <svg {...svgProps}><rect x="3" y="3" width="7" height="18" rx="1.5" /><rect x="14" y="3" width="7" height="11" rx="1.5" /></svg>;
const IconPlus = () => <svg {...svgProps}><path d="M12 5v14M5 12h14" /></svg>;
const IconTune = () => <svg {...svgProps}><path d="M3 6h11M18 6h3M3 12h3M10 12h11M3 18h13M20 18h1" /><circle cx="16" cy="6" r="2" /><circle cx="8" cy="12" r="2" /><circle cx="18" cy="18" r="2" /></svg>;
const IconTrash = () => <svg {...svgProps}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></svg>;

/* ---------- potongan kecil ---------- */

function CountdownBadge({ item, today }: { item: Item; today: Date }) {
  if (item.status === DONE || !item.deadline) return null;
  const d = daysUntil(item.deadline, today);
  if (d < 0) return <Badge color="red" variant="light">Terlambat {Math.abs(d)} hari</Badge>;
  if (d === 0) return <Badge color="orange" variant="light">Hari ini</Badge>;
  if (d <= 7) return <Badge color="yellow" variant="light">H-{d}</Badge>;
  return <Badge color="gray" variant="light">H-{d}</Badge>;
}

function VendorLine({ item }: { item: Item }) {
  if (!item.vendor && !item.contact && !item.social) return null;
  return (
    <Group gap="xs" c="dimmed" fz="sm" wrap="wrap">
      {item.vendor && <Text span fw={600} c="var(--mantine-color-text)" fz="sm">{item.vendor}</Text>}
      {item.contact && <Text span fz="sm">{item.contact}</Text>}
      {item.social && (
        <Text span fz="sm" component="a" href={href(item.social)} target="_blank" rel="noopener noreferrer" c="var(--mantine-primary-color-filled)" style={{ overflowWrap: "anywhere" }}>
          {item.social.replace(/^https?:\/\//, "")}
        </Text>
      )}
    </Group>
  );
}

function StatusMenu({ item, onStatus }: { item: Item; onStatus: (id: string, s: Status) => void }) {
  return (
    <Menu position="bottom-end" shadow="md" width={210} withinPortal>
      <Menu.Target>
        <Badge
          component="button"
          type="button"
          size="lg"
          h={32}
          color={STATUS_COLOR[item.status]}
          variant="light"
          style={{ cursor: "pointer", flex: "none" }}
          aria-label={`Status ${item.name}: ${item.status}. Ketuk untuk mengubah`}
          rightSection={<span aria-hidden>▾</span>}
        >
          {item.status}
        </Badge>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Label>Ubah status</Menu.Label>
        {STATUSES.map((s) => (
          <Menu.Item
            key={s}
            onClick={() => onStatus(item.id, s)}
            fw={s === item.status ? 700 : 400}
            leftSection={<Box w={10} h={10} style={{ borderRadius: "50%", background: `var(--mantine-color-${STATUS_COLOR[s]}-6)` }} />}
            rightSection={s === item.status ? <span aria-hidden>✓</span> : null}
          >
            {s}
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}

/* ---------- ringkasan ---------- */

function Dot({ color, size = 10 }: { color: string; size?: number }) {
  return <Box w={size} h={size} style={{ borderRadius: "50%", background: `var(--mantine-color-${color}-6)`, flex: "none" }} />;
}

function StatTile({ label, value, hint, color, alert }: { label: string; value: number; hint: string; color: string; alert?: boolean }) {
  return (
    <Paper
      withBorder
      radius="lg"
      p={{ base: "sm", sm: "md" }}
      bg={alert ? `var(--mantine-color-${color}-light)` : undefined}
      style={alert ? { borderColor: `var(--mantine-color-${color}-light-hover)` } : undefined}
    >
      <Group gap={8} mb={8} wrap="nowrap">
        <Dot color={color} />
        <Text fz="sm" fw={500} c="dimmed">{label}</Text>
      </Group>
      <Text ff="var(--mantine-font-family-headings)" fz={{ base: 32, sm: 40 }} lh={1} c={alert ? `${color}.7` : undefined} style={{ fontVariantNumeric: "tabular-nums" }}>
        {value}
      </Text>
      <Text fz="xs" c="dimmed" mt={8}>{hint}</Text>
    </Paper>
  );
}

function Summary({ items, today }: { items: Item[]; today: Date }) {
  const total = items.length;
  const done = items.filter((i) => i.status === DONE).length;
  const late = items.filter((i) => isLate(i, today)).length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const perStatus = STATUSES.map((s) => ({ s, n: items.filter((i) => i.status === s).length }));

  return (
    <Stack gap="md" component="section" aria-label="Ringkasan">
      <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="md">
        <StatTile label="Total kebutuhan" value={total} hint={`di ${new Set(items.map((i) => i.categoryId)).size} kategori`} color="gray" />
        <StatTile label="Selesai" value={done} hint={`${pct}% dari total`} color="green" />
        <StatTile label="Belum selesai" value={total - done} hint="masih perlu dikerjakan" color="blue" />
        <StatTile label="Terlambat" value={late} hint={late ? "lewat dari deadline" : "tidak ada yang terlambat"} color="red" alert={late > 0} />
      </SimpleGrid>

      <Paper withBorder radius="lg" p="md">
        <Text fz="sm" fw={500} c="dimmed" mb="sm">Progres keseluruhan</Text>
        <Stack gap="md">
          <Group gap="md" align="center" wrap="nowrap">
            <RingProgress
              size={88}
              thickness={9}
              roundCaps
              sections={[{ value: pct, color: "rose" }]}
              label={<Text ta="center" fw={700} fz="md">{pct}%</Text>}
              style={{ flex: "none" }}
            />
            <Stack gap="xs" style={{ flex: 1, minWidth: 0 }}>
              <Text fw={600} fz={{ base: "md", sm: "lg" }}>{done} dari {total} kebutuhan selesai</Text>
              <Progress.Root size="lg" radius="xl" aria-label="Sebaran status kebutuhan">
                {perStatus.filter((p) => p.n > 0).map((p) => (
                  <Progress.Section key={p.s} value={(p.n / total) * 100} color={STATUS_COLOR[p.s]} />
                ))}
              </Progress.Root>
            </Stack>
          </Group>
          <SimpleGrid cols={{ base: 2, xs: 3 }} spacing="md" verticalSpacing={8}>
            {perStatus.map((p) => (
              <Group key={p.s} gap={8} wrap="nowrap">
                <Dot color={STATUS_COLOR[p.s]} />
                <Text fz="sm" style={{ minWidth: 0 }}>{p.s}</Text>
                <Text fz="sm" fw={700} ml="auto" style={{ fontVariantNumeric: "tabular-nums" }}>{p.n}</Text>
              </Group>
            ))}
          </SimpleGrid>
        </Stack>
      </Paper>
    </Stack>
  );
}

/* ---------- filter status ---------- */

function FilterBar({ items, today, filter, onChange }: { items: Item[]; today: Date; filter: Filter; onChange: (f: Filter) => void }) {
  const count = (f: Filter) => (f === "all" ? items.length : f === "late" ? items.filter((i) => isLate(i, today)).length : items.filter((i) => i.status === f).length);
  const chips: { key: Filter; label: string; color: string }[] = [
    { key: "all", label: "Semua", color: "rose" },
    ...STATUSES.map((s) => ({ key: s as Filter, label: s, color: STATUS_COLOR[s] })),
    { key: "late", label: "Terlambat", color: "red" },
  ];
  return (
    <div className="ck-filters" role="group" aria-label="Filter status">
      {chips.map((c) => (
        <Button
          key={c.key}
          size="sm"
          h={40}
          radius="xl"
          color={c.color}
          variant={filter === c.key ? "filled" : "light"}
          aria-pressed={filter === c.key}
          onClick={() => onChange(c.key)}
          rightSection={<Badge size="sm" circle color={filter === c.key ? "white" : c.color} c={filter === c.key ? `${c.color}.8` : undefined} variant={filter === c.key ? "filled" : "light"}>{count(c.key)}</Badge>}
        >
          {c.label}
        </Button>
      ))}
    </div>
  );
}

/* ---------- tampilan list ---------- */

function ReferencesLine({ item, onOpen }: { item: Item; onOpen: (id: string) => void }) {
  if (item.references.length === 0) {
    if (item.status !== "Cari Referensi") return null;
    return (
      <UnstyledButton onClick={() => onOpen(item.id)} fz="sm" c="var(--mantine-primary-color-filled)" fw={600} style={{ alignSelf: "flex-start" }}>
        + Tambah referensi toko
      </UnstyledButton>
    );
  }
  return (
    <Text fz="sm" c="dimmed" style={{ overflowWrap: "anywhere" }}>
      <Text span fz="sm" fw={600} c="var(--mantine-color-text)">Referensi ({item.references.length}):</Text>{" "}
      {item.references.map((r) => (r.id === item.selectedRefId ? `${r.name} ✓` : r.name)).join(" · ")}
    </Text>
  );
}

function ItemRow({ item, today, onOpen, onStatus }: { item: Item; today: Date; onOpen: (id: string) => void; onStatus: (id: string, s: Status) => void }) {
  const done = item.status === DONE;
  return (
    <div className="ck-row" data-done={done}>
      <Group wrap="nowrap" align="flex-start" gap="sm" py="sm">
        <Checkbox
          mt={3}
          size="md"
          radius="xl"
          checked={done}
          onChange={(e) => onStatus(item.id, e.currentTarget.checked ? DONE : "Belum Mulai")}
          aria-label={`Tandai selesai: ${item.name}`}
        />
        <Stack gap={6} style={{ flex: 1, minWidth: 0 }}>
          <Group justify="space-between" align="flex-start" wrap="nowrap" gap="xs">
            <UnstyledButton onClick={() => onOpen(item.id)} style={{ minWidth: 0, textAlign: "left" }} aria-label={`Buka detail ${item.name}`}>
              <Text fw={600} td={done ? "line-through" : undefined} style={{ overflowWrap: "anywhere" }}>{item.name}</Text>
            </UnstyledButton>
            <StatusMenu item={item} onStatus={onStatus} />
          </Group>
          <Group gap={8}>
            <Text fz="sm" c="dimmed">{item.deadline ? `Deadline ${formatDate(item.deadline)}` : "Tanpa deadline"}</Text>
            <CountdownBadge item={item} today={today} />
          </Group>
          <VendorLine item={item} />
          <ReferencesLine item={item} onOpen={onOpen} />
          {item.note && <Text fz="sm" c="dimmed" style={{ overflowWrap: "anywhere" }}>{item.note}</Text>}
        </Stack>
      </Group>
    </div>
  );
}

function ListView({
  items, categories, today, filter, onOpen, onStatus,
}: {
  items: Item[]; categories: Category[]; today: Date; filter: Filter;
  onOpen: (id: string) => void; onStatus: (id: string, s: Status) => void;
}) {
  const [open, setOpen] = useState<string[]>(() => categories.map((c) => c.id));
  const matches = (it: Item) => filter === "all" || (filter === "late" ? isLate(it, today) : it.status === filter);
  const rank = (i: Item) => (i.status === DONE ? 1 : 0);
  const groups = categories
    .map((c) => ({
      c,
      all: items.filter((i) => i.categoryId === c.id),
      shown: items
        .filter((i) => i.categoryId === c.id && matches(i))
        .sort((a, b) => rank(a) - rank(b) || (a.deadline ?? "9999").localeCompare(b.deadline ?? "9999")),
    }))
    .filter((g) => g.shown.length);

  if (!items.length) return <Text c="dimmed" py="xl">Belum ada kebutuhan. Tekan Tambah kebutuhan untuk mulai.</Text>;
  if (!groups.length) return <Text c="dimmed" py="xl">Tidak ada kebutuhan dengan filter ini.</Text>;

  // saat filter aktif, semua kategori yang cocok dibuka supaya hasilnya langsung terlihat
  const value = filter === "all" ? open : groups.map((g) => g.c.id);
  return (
    <Accordion
      multiple
      variant="separated"
      radius="lg"
      chevronPosition="left"
      value={value}
      onChange={(v) => filter === "all" && setOpen(v)}
      styles={{ content: { paddingTop: 0, paddingBottom: 4 } }}
    >
      {groups.map(({ c, all, shown }) => {
        const d = all.filter((i) => i.status === DONE).length;
        const late = all.filter((i) => isLate(i, today)).length;
        return (
          <Accordion.Item key={c.id} value={c.id}>
            <Accordion.Control>
              <Group justify="space-between" wrap="nowrap" gap="sm">
                <Text fw={600} style={{ minWidth: 0, overflowWrap: "anywhere" }}>{c.name}</Text>
                <Group gap="xs" wrap="nowrap" style={{ flex: "none" }}>
                  {late > 0 && <Badge color="red" variant="light">{late} terlambat</Badge>}
                  <Text fz="sm" c="dimmed">{d}/{all.length}</Text>
                  <Progress value={(d / all.length) * 100} w={56} size="sm" visibleFrom="xs" />
                </Group>
              </Group>
            </Accordion.Control>
            <Accordion.Panel>
              {shown.map((it) => (
                <ItemRow key={it.id} item={it} today={today} onOpen={onOpen} onStatus={onStatus} />
              ))}
            </Accordion.Panel>
          </Accordion.Item>
        );
      })}
    </Accordion>
  );
}

/* ---------- tampilan card (papan status) ---------- */

function BoardView({
  items, categories, today, onOpen, onStatus,
}: {
  items: Item[]; categories: Category[]; today: Date;
  onOpen: (id: string) => void; onStatus: (id: string, s: Status) => void;
}) {
  const [dragId, setDragId] = useState<string | null>(null);
  const [over, setOver] = useState<Status | null>(null);
  const catName = (id: string) => categories.find((c) => c.id === id)?.name ?? "";

  return (
    <Stack gap="xs">
      <Text fz="sm" c="dimmed">Geser card ke kolom lain untuk mengubah statusnya. Ketuk card untuk membuka detail.</Text>
      <div className="ck-board">
        {STATUSES.map((s) => {
          const mine = items.filter((i) => i.status === s);
          return (
            <div
              key={s}
              className={`ck-col ${over === s ? "ck-over" : ""}`}
              onDragOver={(e) => { if (dragId) { e.preventDefault(); setOver(s); } }}
              onDragLeave={() => setOver((o) => (o === s ? null : o))}
              onDrop={(e) => {
                e.preventDefault();
                if (dragId) onStatus(dragId, s);
                setDragId(null); setOver(null);
              }}
            >
              <Group justify="space-between" px={4}>
                <Badge color={STATUS_COLOR[s]} variant="light" size="lg">{s}</Badge>
                <Text fz="sm" fw={600} c="dimmed">{mine.length}</Text>
              </Group>
              {mine.length === 0 && <div className="ck-drop">Lepas card di sini</div>}
              {mine.map((it) => (
                <Paper
                  key={it.id}
                  withBorder
                  radius="md"
                  className={`ck-card ${dragId === it.id ? "ck-dragging" : ""}`}
                  draggable
                  onDragStart={(e: React.DragEvent) => { setDragId(it.id); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", it.id); }}
                  onDragEnd={() => { setDragId(null); setOver(null); }}
                >
                  <UnstyledButton w="100%" p="sm" onClick={() => onOpen(it.id)} style={{ textAlign: "left" }}>
                    <Stack gap={4}>
                      <Text fz="xs" c="dimmed">{catName(it.categoryId)}</Text>
                      <Text fw={600} style={{ overflowWrap: "anywhere" }}>{it.name}</Text>
                      <Group gap={6}>
                        <Text fz="sm" c="dimmed">{it.deadline ? formatDate(it.deadline) : "Tanpa deadline"}</Text>
                        <CountdownBadge item={it} today={today} />
                      </Group>
                      {it.vendor && <Text fz="sm" c="dimmed">{it.vendor}</Text>}
                      {it.references.length > 0 && <Text fz="sm" c="dimmed">{it.references.length} referensi</Text>}
                    </Stack>
                  </UnstyledButton>
                </Paper>
              ))}
            </div>
          );
        })}
      </div>
    </Stack>
  );
}

/* ---------- daftar referensi (di dalam form kebutuhan) ---------- */

interface Draft { id: string | null; name: string; contact: string; social: string; note: string }
const emptyDraft: Draft = { id: null, name: "", contact: "", social: "", note: "" };

function ReferencesEditor({
  refs, selectedId, onChange, onSelect,
}: {
  refs: Reference[];
  selectedId: string | null;
  onChange: (r: Reference[]) => void;
  onSelect: (r: Reference | null) => void;
}) {
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [error, setError] = useState("");
  const set = (k: keyof Draft) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.currentTarget.value; // dibaca sekarang: currentTarget sudah kosong saat updater dijalankan
    setDraft((d) => ({ ...d, [k]: value }));
  };

  function commit() {
    if (!draft.name.trim()) return setError("Isi nama toko atau vendornya dulu.");
    const clean = { name: draft.name.trim(), contact: draft.contact.trim(), social: draft.social.trim(), note: draft.note.trim() };
    if (draft.id) onChange(refs.map((r) => (r.id === draft.id ? { ...r, ...clean } : r)));
    else onChange([...refs, { id: uid(), ...clean }]);
    setDraft(emptyDraft);
    setError("");
  }

  function remove(id: string) {
    onChange(refs.filter((r) => r.id !== id));
    if (selectedId === id) onSelect(null);
    if (draft.id === id) setDraft(emptyDraft);
  }

  return (
    // Enter di kolom referensi menambah referensi, bukan menyimpan seluruh kebutuhan
    <Stack gap="sm" onKeyDown={(e) => { if (e.key === "Enter" && (e.target as HTMLElement).tagName === "INPUT") { e.preventDefault(); commit(); } }}>
      <div>
        <Text fw={600}>Daftar referensi <Text span c="dimmed" fw={400}>({refs.length})</Text></Text>
        <Text fz="sm" c="dimmed">Catat toko atau vendor yang ingin dikunjungi atau dibandingkan. Satu bisa dipilih jadi vendor.</Text>
      </div>

      {refs.length === 0 && <Text fz="sm" c="dimmed">Belum ada referensi. Tambahkan lewat form di bawah.</Text>}

      {refs.map((r) => {
        const chosen = selectedId === r.id;
        return (
          <Paper key={r.id} withBorder radius="md" p="sm" bg={chosen ? "var(--mantine-color-green-light)" : undefined}>
            <Stack gap={6}>
              <Group gap={8}>
                <Text fw={600} style={{ overflowWrap: "anywhere" }}>{r.name}</Text>
                {chosen && <Badge color="green" variant="light">Vendor terpilih</Badge>}
              </Group>
              {(r.contact || r.social) && (
                <Group gap="xs" fz="sm" c="dimmed">
                  {r.contact && <Text span fz="sm">{r.contact}</Text>}
                  {r.social && (
                    <Text span fz="sm" component="a" href={href(r.social)} target="_blank" rel="noopener noreferrer" c="var(--mantine-primary-color-filled)" style={{ overflowWrap: "anywhere" }}>
                      {r.social.replace(/^https?:\/\//, "")}
                    </Text>
                  )}
                </Group>
              )}
              {r.note && <Text fz="sm" c="dimmed" style={{ overflowWrap: "anywhere" }}>{r.note}</Text>}
              <Group gap="xs">
                {chosen ? (
                  <Button h={40} variant="default" onClick={() => onSelect(null)}>Batal pilih</Button>
                ) : (
                  <Button h={40} variant="light" onClick={() => onSelect(r)}>Pilih sebagai vendor</Button>
                )}
                <Button h={40} variant="subtle" onClick={() => { setDraft({ id: r.id, name: r.name, contact: r.contact, social: r.social, note: r.note }); setError(""); }}>Ubah</Button>
                <Button h={40} variant="subtle" color="red" onClick={() => remove(r.id)}>Hapus</Button>
              </Group>
            </Stack>
          </Paper>
        );
      })}

      <Paper withBorder radius="md" p="sm" bg="var(--mantine-color-default-hover)">
        <Stack gap="xs">
          <Text fz="sm" fw={600}>{draft.id ? "Ubah referensi" : "Tambah referensi"}</Text>
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="xs">
            <TextInput label="Nama toko / vendor" withAsterisk placeholder="mis. Toko Emas Sejahtera" value={draft.name} onChange={set("name")} />
            <TextInput label="Kontak toko" placeholder="Nomor WhatsApp" inputMode="tel" value={draft.contact} onChange={set("contact")} />
            <TextInput label="Link sosmed toko" placeholder="instagram.com/namatoko" value={draft.social} onChange={set("social")} />
            <TextInput label="Catatan referensi" placeholder="mis. ada promo, buka sampai jam 5" value={draft.note} onChange={set("note")} />
          </SimpleGrid>
          {error && <Text c="red" fz="sm" role="alert">{error}</Text>}
          <Group gap="xs">
            <Button h={40} onClick={commit}>{draft.id ? "Simpan perubahan" : "Tambah ke daftar"}</Button>
            {draft.id && <Button h={40} variant="default" onClick={() => { setDraft(emptyDraft); setError(""); }}>Batal</Button>}
          </Group>
        </Stack>
      </Paper>
    </Stack>
  );
}

/* ---------- form tambah/ubah kebutuhan ---------- */

type SavePayload = NewItem & { newCategory?: string };

function ItemModal({
  item, categories, onSave, onDelete, onClose,
}: {
  item: Item | null; // null = tambah baru
  categories: Category[];
  /** keepOpen = tetap terbuka untuk input berikutnya. Mengembalikan id kategori yang dipakai. */
  onSave: (data: SavePayload, id: string | null, keepOpen?: boolean) => string;
  onDelete: (id: string) => void;
  onClose: () => void;
}) {
  const mobile = useMediaQuery("(max-width: 48em)");
  const nameRef = useRef<HTMLInputElement>(null);
  const [categoryId, setCategoryId] = useState(item?.categoryId ?? categories[0]?.id ?? "new");
  const [newCategory, setNewCategory] = useState("");
  const [name, setName] = useState(item?.name ?? "");
  const [status, setStatus] = useState<Status>(item?.status ?? "Belum Mulai");
  const [deadline, setDeadline] = useState(item?.deadline ?? "");
  const [vendor, setVendor] = useState(item?.vendor ?? "");
  const [contact, setContact] = useState(item?.contact ?? "");
  const [social, setSocial] = useState(item?.social ?? "");
  const [note, setNote] = useState(item?.note ?? "");
  const [refs, setRefs] = useState<Reference[]>(item?.references ?? []);
  const [selectedRefId, setSelectedRefId] = useState<string | null>(item?.selectedRefId ?? null);
  const [error, setError] = useState("");
  const [confirmDel, setConfirmDel] = useState(false);
  // bagian tambahan terlipat untuk kebutuhan baru supaya input cepat; terbuka jika sudah ada isinya
  const [sections, setSections] = useState<string[]>(() => [
    ...(item && item.references.length ? ["refs"] : []),
    ...(item && (item.vendor || item.contact || item.social || item.note) ? ["vendor"] : []),
  ]);

  function pick(r: Reference | null) {
    if (!r) { setSelectedRefId(null); return; }
    setSelectedRefId(r.id);
    setVendor(r.name);
    setContact(r.contact);
    setSocial(r.social);
    setSections((s) => (s.includes("vendor") ? s : [...s, "vendor"]));
  }

  function collect(): SavePayload | null {
    if (!name.trim()) { setError("Isi nama kebutuhan dulu."); return null; }
    if (categoryId === "new" && !newCategory.trim()) { setError("Isi nama kategori baru dulu."); return null; }
    return { categoryId, newCategory: newCategory.trim(), name: name.trim(), status, deadline: deadline || null, vendor: vendor.trim(), contact: contact.trim(), social: social.trim(), note: note.trim(), references: refs, selectedRefId };
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const data = collect();
    if (data) onSave(data, item?.id ?? null);
  }

  function submitAgain() {
    const data = collect();
    if (!data) return;
    const usedCategory = onSave(data, null, true);
    setCategoryId(usedCategory);
    setNewCategory("");
    setName(""); setStatus("Belum Mulai"); setDeadline("");
    setVendor(""); setContact(""); setSocial(""); setNote("");
    setRefs([]); setSelectedRefId(null); setSections([]); setError("");
    nameRef.current?.focus();
  }

  return (
    <Modal opened onClose={onClose} title={<span style={modalTitle}>{item ? "Ubah kebutuhan" : "Tambah kebutuhan"}</span>} fullScreen={!!mobile} centered size="lg" radius="lg">
      <form onSubmit={submit}>
        <Stack gap="md">
          <SimpleGrid cols={{ base: 1, sm: 2 }}>
            <Select
              label="Kategori"
              withAsterisk
              searchable
              allowDeselect={false}
              value={categoryId}
              onChange={(v) => setCategoryId(v ?? categoryId)}
              data={[...categories.map((c) => ({ value: c.id, label: c.name })), { value: "new", label: "+ Kategori baru…" }]}
              comboboxProps={{ withinPortal: true }}
            />
            {categoryId === "new" && (
              <TextInput label="Nama kategori baru" placeholder="mis. Honeymoon" value={newCategory} onChange={(e) => setNewCategory(e.currentTarget.value)} data-autofocus />
            )}
          </SimpleGrid>
          <TextInput ref={nameRef} label="Kebutuhan" withAsterisk placeholder="mis. Sewa gaun pengantin" value={name} onChange={(e) => setName(e.currentTarget.value)} data-autofocus={categoryId !== "new"} />
          <SimpleGrid cols={{ base: 1, sm: 2 }}>
            <Select label="Status" allowDeselect={false} value={status} onChange={(v) => setStatus((v as Status) ?? status)} data={[...STATUSES]} />
            <TextInput label="Deadline" type="date" value={deadline} onChange={(e) => setDeadline(e.currentTarget.value)} />
          </SimpleGrid>

          <Accordion multiple variant="contained" radius="md" value={sections} onChange={setSections}>
            <Accordion.Item value="refs">
              <Accordion.Control>
                <Group gap="xs">
                  <Text fw={600}>Daftar referensi toko</Text>
                  <Badge variant="light" circle>{refs.length}</Badge>
                </Group>
              </Accordion.Control>
              <Accordion.Panel>
                <ReferencesEditor refs={refs} selectedId={selectedRefId} onChange={setRefs} onSelect={pick} />
              </Accordion.Panel>
            </Accordion.Item>
            <Accordion.Item value="vendor">
              <Accordion.Control>
                <Group gap="xs">
                  <Text fw={600}>Vendor &amp; catatan</Text>
                  {vendor && <Badge variant="light" color="green" maw={180}>{vendor}</Badge>}
                </Group>
              </Accordion.Control>
              <Accordion.Panel>
                <Stack gap="sm">
                  <Text fz="sm" c="dimmed">{selectedRefId ? "Terisi dari referensi yang dipilih. Masih bisa diubah manual." : "Isi manual, atau pilih salah satu dari daftar referensi."}</Text>
                  <SimpleGrid cols={{ base: 1, sm: 2 }}>
                    <TextInput label="Nama vendor" value={vendor} onChange={(e) => setVendor(e.currentTarget.value)} />
                    <TextInput label="Kontak vendor" placeholder="Nomor WhatsApp" inputMode="tel" value={contact} onChange={(e) => setContact(e.currentTarget.value)} />
                  </SimpleGrid>
                  <TextInput label="Link sosial media" placeholder="instagram.com/namavendor" value={social} onChange={(e) => setSocial(e.currentTarget.value)} />
                  <Textarea label="Catatan" autosize minRows={3} value={note} onChange={(e) => setNote(e.currentTarget.value)} />
                </Stack>
              </Accordion.Panel>
            </Accordion.Item>
          </Accordion>

          {error && <Text c="red" fz="sm" role="alert">{error}</Text>}

          <Group justify="space-between" wrap="wrap" className="ck-foot">
            <div>
              {item && (confirmDel ? (
                <Group gap="xs">
                  <Text fz="sm">Hapus kebutuhan ini?</Text>
                  <Button color="red" onClick={() => onDelete(item.id)}>Ya, hapus</Button>
                  <Button variant="default" onClick={() => setConfirmDel(false)}>Batal</Button>
                </Group>
              ) : (
                <Button variant="subtle" color="red" leftSection={<IconTrash />} onClick={() => setConfirmDel(true)}>Hapus</Button>
              ))}
            </div>
            <Group gap="xs" className="ck-foot-actions">
              <Button variant="default" onClick={onClose}>Batal</Button>
              {!item && <Button variant="light" onClick={submitAgain}>Simpan &amp; tambah lagi</Button>}
              <Button type="submit">Simpan</Button>
            </Group>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}

/* ---------- kelola kategori ---------- */

function CategoryPanel({
  cat, items, selected, onToggle, onToggleAll, onRename, onDeleteCategory, onAddItem, onDeleteOne,
}: {
  cat: Category; items: Item[]; selected: string[];
  onToggle: (id: string) => void;
  onToggleAll: (ids: string[], on: boolean) => void;
  onRename: (id: string, name: string) => string | null;
  onDeleteCategory: (id: string) => string | null;
  onAddItem: (categoryId: string, name: string) => void;
  onDeleteOne: (id: string) => void;
}) {
  const [value, setValue] = useState(cat.name);
  const [fresh, setFresh] = useState("");
  const [msg, setMsg] = useState("");
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const ids = items.map((i) => i.id);
  const chosen = ids.filter((id) => selected.includes(id)).length;

  return (
    <Stack gap="sm">
      <Group gap="xs" wrap="wrap">
        <TextInput style={{ flex: "1 1 180px" }} value={value} onChange={(e) => setValue(e.currentTarget.value)} aria-label={`Nama kategori ${cat.name}`} />
        <Button variant="default" disabled={value.trim() === cat.name} onClick={() => setMsg(onRename(cat.id, value) ?? "")}>Simpan nama</Button>
        <Button variant="subtle" color="red" onClick={() => setMsg(onDeleteCategory(cat.id) ?? "")}>Hapus kategori</Button>
      </Group>
      {msg && <Text c="red" fz="sm" role="alert">{msg}</Text>}

      <Divider label={`Kebutuhan di kategori ini (${items.length})`} labelPosition="left" />

      {items.length === 0 ? (
        <Text fz="sm" c="dimmed">Belum ada kebutuhan di kategori ini.</Text>
      ) : (
        <Stack gap={2}>
          <Checkbox
            size="sm"
            label="Pilih semua"
            checked={chosen === ids.length}
            indeterminate={chosen > 0 && chosen < ids.length}
            onChange={(e) => onToggleAll(ids, e.currentTarget.checked)}
            mb={4}
          />
          {items.map((it) => (
            <Group key={it.id} gap="xs" wrap="nowrap" py={4} className="ck-mrow">
              <Checkbox size="sm" checked={selected.includes(it.id)} onChange={() => onToggle(it.id)} aria-label={`Pilih ${it.name}`} />
              <Text fz="sm" fw={500} style={{ flex: 1, minWidth: 0, overflowWrap: "anywhere" }}>{it.name}</Text>
              <Badge color={STATUS_COLOR[it.status]} variant="light" visibleFrom="xs">{it.status}</Badge>
              {confirmId === it.id ? (
                <Group gap={4} wrap="nowrap">
                  <Button size="xs" h={36} color="red" onClick={() => { onDeleteOne(it.id); setConfirmId(null); }}>Hapus</Button>
                  <Button size="xs" h={36} variant="default" onClick={() => setConfirmId(null)}>Batal</Button>
                </Group>
              ) : (
                <ActionIcon variant="subtle" color="red" size={40} aria-label={`Hapus ${it.name}`} onClick={() => setConfirmId(it.id)}>
                  <IconTrash />
                </ActionIcon>
              )}
            </Group>
          ))}
        </Stack>
      )}

      <form onSubmit={(e) => { e.preventDefault(); if (fresh.trim()) { onAddItem(cat.id, fresh.trim()); setFresh(""); } }}>
        <Group gap="xs" wrap="nowrap">
          <TextInput style={{ flex: 1 }} placeholder={`Tambah kebutuhan di ${cat.name}`} aria-label={`Tambah kebutuhan di ${cat.name}`} value={fresh} onChange={(e) => setFresh(e.currentTarget.value)} />
          <Button type="submit" disabled={!fresh.trim()} leftSection={<IconPlus />}>Tambah</Button>
        </Group>
      </form>
    </Stack>
  );
}

function CategoryModal({
  categories, items, onAddCategory, onRename, onDeleteCategory, onAddItem, onDeleteItems, onClose,
}: {
  categories: Category[]; items: Item[];
  onAddCategory: (name: string) => void;
  onRename: (id: string, name: string) => string | null;
  onDeleteCategory: (id: string) => string | null;
  onAddItem: (categoryId: string, name: string) => void;
  onDeleteItems: (ids: string[]) => void;
  onClose: () => void;
}) {
  const mobile = useMediaQuery("(max-width: 48em)");
  const [fresh, setFresh] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [open, setOpen] = useState<string[]>([]);
  const [confirmBulk, setConfirmBulk] = useState(false);

  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const toggleAll = (ids: string[], on: boolean) => setSelected((s) => (on ? [...new Set([...s, ...ids])] : s.filter((x) => !ids.includes(x))));
  const deleteOne = (id: string) => { onDeleteItems([id]); setSelected((s) => s.filter((x) => x !== id)); };
  const bulkDelete = () => { onDeleteItems(selected); setSelected([]); setConfirmBulk(false); };

  return (
    <Modal opened onClose={onClose} title={<span style={modalTitle}>Kelola kategori</span>} fullScreen={!!mobile} centered size="lg" radius="lg">
      <Stack gap="md">
        <Text fz="sm" c="dimmed">Buka sebuah kategori untuk melihat kebutuhannya. Hapus satu kebutuhan lewat ikon tempat sampah, atau centang beberapa lalu hapus sekaligus. Kategori baru bisa langsung ditambah di sini.</Text>

        <form onSubmit={(e) => { e.preventDefault(); if (fresh.trim()) { onAddCategory(fresh.trim()); setFresh(""); } }}>
          <Group gap="xs" wrap="nowrap">
            <TextInput style={{ flex: 1 }} placeholder="Nama kategori baru" aria-label="Nama kategori baru" value={fresh} onChange={(e) => setFresh(e.currentTarget.value)} />
            <Button type="submit" disabled={!fresh.trim()} leftSection={<IconPlus />}>Tambah kategori</Button>
          </Group>
        </form>

        {selected.length > 0 && (
          <Paper radius="md" p="sm" bg="var(--mantine-primary-color-light)" className="ck-bulk" role="region" aria-label="Aksi untuk kebutuhan yang dipilih">
            <Group justify="space-between" wrap="wrap" gap="xs">
              <Text fw={600} fz="sm">{selected.length} kebutuhan dipilih</Text>
              {confirmBulk ? (
                <Group gap="xs">
                  <Text fz="sm">Hapus {selected.length} kebutuhan?</Text>
                  <Button color="red" onClick={bulkDelete}>Ya, hapus</Button>
                  <Button variant="default" onClick={() => setConfirmBulk(false)}>Batal</Button>
                </Group>
              ) : (
                <Group gap="xs">
                  <Button variant="default" onClick={() => setSelected([])}>Batal pilih</Button>
                  <Button color="red" leftSection={<IconTrash />} onClick={() => setConfirmBulk(true)}>Hapus yang dipilih</Button>
                </Group>
              )}
            </Group>
          </Paper>
        )}

        <Accordion multiple variant="separated" radius="md" value={open} onChange={setOpen}>
          {categories.map((c) => {
            const mine = items.filter((i) => i.categoryId === c.id);
            return (
              <Accordion.Item key={c.id} value={c.id}>
                <Accordion.Control>
                  <Group justify="space-between" wrap="nowrap" gap="sm">
                    <Text fw={600} style={{ minWidth: 0, overflowWrap: "anywhere" }}>{c.name}</Text>
                    <Badge variant="light" color={mine.length ? "gray" : "red"} style={{ flex: "none" }}>{mine.length} kebutuhan</Badge>
                  </Group>
                </Accordion.Control>
                <Accordion.Panel>
                  <CategoryPanel
                    cat={c}
                    items={mine}
                    selected={selected}
                    onToggle={toggle}
                    onToggleAll={toggleAll}
                    onRename={onRename}
                    onDeleteCategory={onDeleteCategory}
                    onAddItem={onAddItem}
                    onDeleteOne={deleteOne}
                  />
                </Accordion.Panel>
              </Accordion.Item>
            );
          })}
        </Accordion>
      </Stack>
    </Modal>
  );
}

/* ---------- kerangka aplikasi ---------- */

const NAV = ["Home", "Checklist", "Budget", "Tamu", "Lainnya"];

function NavItems() {
  return NAV.map((n) => (
    <span key={n} className={n === "Checklist" ? "ck-navOn" : "ck-navOff"} aria-current={n === "Checklist" ? "page" : undefined}>{n}</span>
  ));
}

/* ---------- halaman ---------- */

export default function ChecklistApp() {
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [today] = useState(startOfToday);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [items, setItems] = useState<Item[]>(() => sampleItems(startOfToday(), initialCategories()));
  const [view, setView] = useState<View>(loadView);
  const [filter, setFilter] = useState<Filter>("all");
  const [modal, setModal] = useState<null | { type: "item"; id: string | null } | { type: "cats" }>(null);
  const [toast, setToast] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function showToast(text: string) {
    setToast(text);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(""), 2600);
  }

  function chooseView(v: View) {
    setView(v);
    try { localStorage.setItem(VIEW_KEY, v); } catch { /* penyimpanan tidak tersedia */ }
  }

  function setStatus(id: string, s: Status) {
    setItems((all) => all.map((i) => (i.id === id ? { ...i, status: s } : i)));
  }

  function saveItem(data: NewItem & { newCategory?: string }, id: string | null, keepOpen = false): string {
    const { newCategory, ...rest } = data;
    let categoryId = rest.categoryId;
    if (categoryId === "new") {
      categoryId = `cat-${uid()}`;
      setCategories((all) => [...all, { id: categoryId, name: newCategory ?? "" }]);
    }
    if (id) setItems((all) => all.map((i) => (i.id === id ? { ...i, ...rest, categoryId } : i)));
    else setItems((all) => [...all, { ...rest, categoryId, id: uid() }]);
    showToast(id ? "Perubahan disimpan." : `"${rest.name}" ditambahkan.`);
    if (!keepOpen) setModal(null);
    return categoryId;
  }

  function addItemToCategory(categoryId: string, name: string) {
    setItems((all) => [...all, { id: uid(), categoryId, name, status: "Belum Mulai", deadline: null, vendor: "", contact: "", social: "", note: "", references: [], selectedRefId: null }]);
    showToast(`"${name}" ditambahkan.`);
  }

  function deleteItems(ids: string[]) {
    setItems((all) => all.filter((i) => !ids.includes(i.id)));
    showToast(ids.length === 1 ? "Kebutuhan dihapus." : `${ids.length} kebutuhan dihapus.`);
  }

  function deleteItem(id: string) {
    setItems((all) => all.filter((i) => i.id !== id));
    showToast("Kebutuhan dihapus.");
    setModal(null);
  }

  function renameCategory(id: string, name: string): string | null {
    if (!name.trim()) return "Nama kategori tidak boleh kosong.";
    setCategories((all) => all.map((c) => (c.id === id ? { ...c, name: name.trim() } : c)));
    return null;
  }

  function deleteCategory(id: string): string | null {
    const n = items.filter((i) => i.categoryId === id).length;
    if (n > 0) return `Tidak bisa dihapus: masih ada ${n} kebutuhan di kategori ini. Pindahkan atau hapus kebutuhannya dulu.`;
    setCategories((all) => all.filter((c) => c.id !== id));
    return null;
  }

  const editing = modal?.type === "item" && modal.id ? items.find((i) => i.id === modal.id) ?? null : null;

  return (
    <MantineProvider theme={theme} defaultColorScheme="auto">
      <div className="ck-root">
        <aside className="ck-sidebar" aria-label="Navigasi">
          <Title order={2} className="ck-brand">Wedding Planner</Title>
          <nav><NavItems /></nav>
        </aside>

        <main className="ck-main">
          <Stack gap={4}>
            <Text fz="xs" tt="uppercase" lts="0.08em" c="dimmed">Persiapan pernikahan</Text>
            <Title order={1} fz={{ base: 34, sm: 44 }} lh={1.05}>Wedding Checklist</Title>
            <Text c="dimmed" maw={560}>Semua yang perlu disiapkan, di satu tempat. Data di bawah adalah contoh untuk preview.</Text>
          </Stack>

          {!mounted ? (
            <Text c="dimmed" py="xl" aria-busy="true">Memuat checklist…</Text>
          ) : (
            <>
              <Summary items={items} today={today} />

              <div className="ck-toolbar">
                <SegmentedControl
                  value={view}
                  onChange={(v) => chooseView(v as View)}
                  data={[
                    { value: "list", label: <Center inline style={{ gap: 8 }}><IconList /><span>List</span></Center> },
                    { value: "card", label: <Center inline style={{ gap: 8 }}><IconBoard /><span>Card</span></Center> },
                  ]}
                  size="md"
                  radius="xl"
                  aria-label="Pilihan tampilan: List atau Card"
                />
                <div className="ck-actions">
                  <Button className="ck-act" variant="default" h={44} leftSection={<IconTune />} onClick={() => setModal({ type: "cats" })}>Kelola kategori</Button>
                  <Button className="ck-act" h={44} leftSection={<IconPlus />} onClick={() => setModal({ type: "item", id: null })}>Tambah kebutuhan</Button>
                </div>
              </div>

              {view === "list" ? (
                <>
                  <FilterBar items={items} today={today} filter={filter} onChange={setFilter} />
                  <ListView items={items} categories={categories} today={today} filter={filter} onOpen={(id) => setModal({ type: "item", id })} onStatus={setStatus} />
                </>
              ) : (
                <BoardView items={items} categories={categories} today={today} onOpen={(id) => setModal({ type: "item", id })} onStatus={setStatus} />
              )}
            </>
          )}
        </main>

        <nav className="ck-bottomNav" aria-label="Navigasi"><NavItems /></nav>

        <div style={{ position: "fixed", left: 0, right: 0, bottom: 92, display: "flex", justifyContent: "center", pointerEvents: "none", zIndex: 400 }} role="status" aria-live="polite">
          {toast && <Paper shadow="md" radius="xl" px="md" py={8} bg="var(--mantine-color-dark-7)" c="white" fz="sm">{toast}</Paper>}
        </div>

        {modal?.type === "item" && (
          <ItemModal key={modal.id ?? "new"} item={editing} categories={categories} onSave={saveItem} onDelete={deleteItem} onClose={() => setModal(null)} />
        )}
        {modal?.type === "cats" && (
          <CategoryModal
            categories={categories}
            items={items}
            onAddCategory={(name) => setCategories((all) => [...all, { id: `cat-${uid()}`, name }])}
            onRename={renameCategory}
            onDeleteCategory={deleteCategory}
            onAddItem={addItemToCategory}
            onDeleteItems={deleteItems}
            onClose={() => setModal(null)}
          />
        )}
      </div>
    </MantineProvider>
  );
}
