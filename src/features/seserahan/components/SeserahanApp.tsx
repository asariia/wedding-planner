"use client";

import {
  Box,
  Card,
  Group,
  Paper,
  Progress,
  SegmentedControl,
  SimpleGrid,
  Skeleton as MSkeleton,
  Stack,
  Text,
  ThemeIcon,
  Title,
  UnstyledButton,
} from "@mantine/core";
import {
  IconAlertTriangle,
  IconCheck,
  IconClock,
  IconEyeOff,
  IconFlame,
  IconGift,
  IconInbox,
  IconPackage,
  IconPlus,
  IconRulerMeasure,
  IconSettings,
  IconShoppingBag,
  IconTruckDelivery,
} from "@tabler/icons-react";
import { useCallback, useMemo, useState } from "react";
import "../seserahan.css";
import { dispatch, useHydrated, useSeserahan } from "../store";
import {
  daysUntil,
  eventTotals,
  eventWarnings,
  formatDate,
  isVisibleTo,
  itemStatus,
  itemValue,
  needsOptionChoice,
  qtyBought,
  qtyReceived,
  rp,
  rpShort,
  type EventTotals,
} from "../logic";
import {
  CATEGORIES,
  CATEGORY_ICON,
  EVENT_META,
  EVENT_ORDER,
  PAYER_LABEL,
  STATUS_COLOR,
} from "../constants";
import type { Member, SeserahanBox, SeserahanEvent, SeserahanItem, SeserahanState } from "../types";
import { Button, Pill, Toaster, toast } from "./ui";
import { useSession } from "@/lib/auth";
import { BoxBoard } from "./BoxBoard";
import { ItemSheet } from "./ItemSheet";
import { BoxSheet, EventSettingsSheet, ProfileSheet } from "./Sheets";
import { SetupScreen } from "./Setup";

type View = "list" | "box";
type Filter = "all" | "todo" | "shipping" | "ready" | "surprise";
type Open =
  | { kind: "none" }
  | { kind: "item"; id: string | null; boxId?: string | null }
  | { kind: "box"; id: string }
  | { kind: "settings" }
  | { kind: "profile" };

export function SeserahanApp() {
  const hydrated = useHydrated();
  const s = useSeserahan();

  if (!hydrated) return <Skeleton />;
  if (!s.setupDone) return (<><SetupScreen state={s} /><Toaster /></>);
  return <Tracker s={s} />;
}

function Tracker({ s }: { s: SeserahanState }) {
  const active = s.events.filter((e) => e.isActive);
  const [eventId, setEventId] = useState<string | null>(null);
  const event = active.find((e) => e.id === eventId) ?? pickDefault(active);
  const [view, setView] = useState<View>("list");
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<Open>({ kind: "none" });
  const close = useCallback(() => setOpen({ kind: "none" }), [setOpen]);

  if (!event) {
    return (
      <Shell s={s} onProfile={() => setOpen({ kind: "profile" })}>
        <Card ta="center" py={48}>
          <ThemeIcon size={56} radius="xl" variant="light" color="gray" mx="auto"><IconEyeOff size={28} stroke={1.4} /></ThemeIcon>
          <Title order={2} fz="xl" mt="md">Belum ada rangkaian yang aktif</Title>
          <Box mt="lg"><Button variant="primary" onClick={() => dispatch({ type: "resetToSetup" })}>Atur ulang seserahan</Button></Box>
        </Card>
      </Shell>
    );
  }

  const boxes = s.boxes.filter((b) => b.eventId === event.id).sort((a, b) => a.order - b.order);
  const allItems = s.items.filter((i) => i.eventId === event.id);
  const totals = eventTotals(event, allItems, boxes);
  const warnings = eventWarnings(event, allItems, boxes);

  return (
    <Shell s={s} onProfile={() => setOpen({ kind: "profile" })}>
      <EventTabs s={s} events={active} current={event.id} onPick={(id) => { setEventId(id); setFilter("all"); }} />

      <div className="ss-main" style={{ marginTop: 24 }}>
        <Stack gap="sm" className="ss-side">
          <Summary event={event} totals={totals} onSettings={() => setOpen({ kind: "settings" })} />
          {warnings.length > 0 && (
            <Stack gap={8} component="ul" aria-label="Peringatan" m={0} p={0} style={{ listStyle: "none" }}>
              {warnings.map((w) => (
                <Paper key={w.id} component="li" px="md" py="sm" radius="md" bg={w.tone === "bad" ? "red.0" : "beige.2"}>
                  <Group gap="sm" wrap="nowrap" align="flex-start">
                    {w.tone === "bad" ? <IconAlertTriangle size={18} color="var(--mantine-color-red-7)" style={{ flex: "none", marginTop: 2 }} /> : <IconClock size={18} color="var(--mantine-color-beige-9)" style={{ flex: "none", marginTop: 2 }} />}
                    <Text fz="sm" c="forest.8">{w.text}</Text>
                  </Group>
                </Paper>
              ))}
            </Stack>
          )}
          <PayerBreakdown s={s} />
        </Stack>

        <Box component="section" miw={0}>
          <Toolbar view={view} setView={setView} filter={filter} setFilter={setFilter} hasSurprise={allItems.some((i) => i.isSurprise && i.createdBy === s.viewer)} onAdd={() => setOpen({ kind: "item", id: null })} />
          {view === "list" ? (
            <ItemList
              s={s}
              items={allItems}
              boxes={boxes}
              filter={filter}
              eventType={event.type}
              onOpen={(id) => setOpen({ kind: "item", id })}
            />
          ) : (
            <BoxBoard
              event={event}
              boxes={boxes}
              items={allItems}
              viewer={s.viewer}
              onOpenBox={(id) => setOpen({ kind: "box", id })}
              onOpenItem={(id) => setOpen({ kind: "item", id })}
            />
          )}
        </Box>
      </div>

      {/* tombol tambah di HP */}
      <div className="ss-fab">
        <Button variant="primary" onClick={() => setOpen({ kind: "item", id: null })} leftSection={<IconPlus size={18} />}>
          Item
        </Button>
      </div>

      <ItemSheet
        open={open.kind === "item"}
        itemId={open.kind === "item" ? open.id : null}
        key={open.kind === "item" ? open.id ?? "new" : "closed"}
        s={s}
        event={event}
        boxes={boxes}
        onClose={close}
        onCreated={(id) => setOpen({ kind: "item", id })}
      />
      {open.kind === "box" && (
        <BoxSheet s={s} event={event} boxId={open.id} onClose={close} onOpenItem={(id) => setOpen({ kind: "item", id })} />
      )}
      <EventSettingsSheet open={open.kind === "settings"} s={s} event={event} onClose={close} />
      <ProfileSheet open={open.kind === "profile"} s={s} initialSide={EVENT_META[event.type].side} onClose={close} />
    </Shell>
  );
}

function pickDefault(active: SeserahanEvent[]) {
  // rangkaian terdekat yang belum lewat; fallback yang pertama
  const upcoming = active
    .map((e) => ({ e, h: daysUntil(e.date) }))
    .filter((x) => x.h !== null && x.h >= 0)
    .sort((a, b) => a.h! - b.h!);
  return upcoming[0]?.e ?? active[0] ?? null;
}

// ---------- Shell & header ----------

function Shell({ s, onProfile, children }: { s: SeserahanState; onProfile: () => void; children: React.ReactNode }) {
  return (
    <Box p={{ base: "md", sm: "xl" }} maw={1180}>
      <Group justify="space-between" align="flex-end" gap="md" mb={32}>
        <div>
          <Text className="eyebrow">Hantaran & balasan</Text>
          <Title order={1} fz={{ base: 30, sm: 40 }} fw={300} lts="-0.01em">Seserahan</Title>
          <Text c="dimmed" mt={4}>Dari wishlist sampai box siap dibawa. Nggak ada yang ketinggalan.</Text>
        </div>
        <Group gap="sm">
          <ViewerSwitch viewer={s.viewer} />
          <Button onClick={onProfile} leftSection={<IconRulerMeasure size={16} />}>Ukuran</Button>
        </Group>
      </Group>
      {children}
      <Toaster />
    </Box>
  );
}

function ViewerSwitch({ viewer }: { viewer: Member }) {
  const session = useSession();
  return (
    <SegmentedControl
      value={viewer}
      onChange={(m) => dispatch({ type: "setViewer", viewer: m as Member })}
      aria-label="Lihat sebagai"
      title={`Simulasi sudut pandang (belum terhubung ke akun${session ? `, kamu login sebagai ${session.nickname}` : ""})`}
      radius="xl"
      color="forest"
      data={[
        { value: "bride", label: "Bride" },
        { value: "groom", label: "Groom" },
      ]}
    />
  );
}

// ---------- Rangkaian tabs ----------

function EventTabs({ s, events, current, onPick }: { s: SeserahanState; events: SeserahanEvent[]; current: string; onPick: (id: string) => void }) {
  const sorted = [...events].sort((a, b) => EVENT_ORDER.indexOf(a.type) - EVENT_ORDER.indexOf(b.type));
  return (
    <nav aria-label="Rangkaian" className="ss-scroll-x">
      {sorted.map((e) => {
        const meta = EVENT_META[e.type];
        const items = s.items.filter((i) => i.eventId === e.id);
        const t = eventTotals(e, items, s.boxes.filter((b) => b.eventId === e.id));
        const pct = t.itemsTotal ? Math.round((t.itemsReady / t.itemsTotal) * 100) : 0;
        const on = e.id === current;
        return (
          <UnstyledButton key={e.id} onClick={() => onPick(e.id)} aria-current={on ? "true" : undefined} miw={{ base: 230, sm: 0 }} display="block">
            <Card className="ss-card" data-active={on || undefined} p="lg" h="100%" bg={on ? `${meta.color}.0` : undefined}>
              <Group justify="space-between" mb="md">
                <ThemeIcon size={40} radius="md" variant="light" color={meta.color}><meta.icon size={22} stroke={1.5} /></ThemeIcon>
                <HChip date={e.date} />
              </Group>
              <Text fz="lg" fw={500} ff="heading" c="forest.8" lh={1.2}>{meta.short}</Text>
              <Text fz="xs" c="dimmed" mt={2}>{meta.from} → {meta.to} · {formatDate(e.date)}</Text>
              <Group gap="sm" mt="md" wrap="nowrap">
                <Progress value={pct} color="forest" size="sm" radius="xl" style={{ flex: 1 }} aria-label={`Progres ${meta.short}`} />
                <Text fz="xs" ff="heading" style={{ fontVariantNumeric: "tabular-nums" }}>{pct}%</Text>
              </Group>
            </Card>
          </UnstyledButton>
        );
      })}
    </nav>
  );
}

export function HChip({ date }: { date: string | null }) {
  const h = daysUntil(date);
  if (h === null) return <Pill color="gray">Tanggal?</Pill>;
  if (h < 0) return <Pill color="moss">Sudah lewat</Pill>;
  if (h === 0) return <Pill color="rosy">Hari ini</Pill>;
  return <Pill color={h <= 7 ? "rosy" : "forest"}>H-{h}</Pill>;
}

// ---------- Summary ----------

function Summary({ event, totals: t, onSettings }: { event: SeserahanEvent; totals: EventTotals; onSettings: () => void }) {
  const spentW = t.target ? Math.min(t.spent / t.target, 1) * 100 : 0;
  const projW = t.target ? Math.min(Math.max(t.projection - t.spent, 0) / t.target, 1 - spentW / 100) * 100 : 0;
  const mood =
    t.level === "over" ? { text: `Lewat ${rp(-(t.remaining ?? 0))} dari target`, color: "red.8" }
    : t.level === "near" ? { text: `Hampir mentok, sisa ${rp(t.remaining ?? 0)}`, color: "rosy.8" }
    : t.level === "ok" ? { text: `Aman, sisa ${rp(t.remaining ?? 0)}`, color: "moss.9" }
    : { text: "Belum pasang target", color: "dimmed" };
  const projColor = t.level === "over" ? "red.4" : t.level === "near" ? "rosy.3" : "beige.4";

  return (
    <Card>
      <Group justify="space-between" gap="xs">
        <Text className="eyebrow">Budget · {PAYER_LABEL[event.payer]}</Text>
        <Button variant="soft" onClick={onSettings} leftSection={<IconSettings size={14} />} size="compact-xs">Atur</Button>
      </Group>
      <Text mt="sm" fz={30} ff="heading" fw={400} lh={1.1} c="forest.8" style={{ fontVariantNumeric: "tabular-nums" }}>{rp(t.projection)}</Text>
      <Text fz="xs" c="dimmed" mt={4}>proyeksi total{t.target ? ` dari target ${rp(t.target)}` : ""}</Text>

      {t.target ? (
        <Box mt="md">
          <Progress.Root size="md" radius="xl" aria-hidden>
            <Progress.Section value={spentW} color="forest.8" />
            <Progress.Section value={projW} color={projColor} />
          </Progress.Root>
          <Group justify="space-between" mt={8} fz="xs" c="dimmed">
            <Group gap={6}><Box w={8} h={8} bg="forest.8" style={{ borderRadius: "50%" }} /><span>terpakai</span></Group>
            <Group gap={6}><Box w={8} h={8} bg={projColor} style={{ borderRadius: "50%" }} /><span>rencana sisa</span></Group>
          </Group>
        </Box>
      ) : null}
      <Text mt="sm" fz="sm" fw={500} c={mood.color}>{mood.text}</Text>

      <SimpleGrid cols={3} mt="md" pt="md" style={{ borderTop: "1px solid var(--mantine-color-beige-3)", textAlign: "center" }} component="dl">
        <Stat label="Terpakai" value={rpShort(t.spent)} />
        <Stat label="Item siap" value={`${t.itemsReady}/${t.itemsTotal}`} />
        <Stat label="Box siap" value={t.boxesTotal ? `${t.boxesReady}/${t.boxesTotal}` : "—"} />
      </SimpleGrid>
      {t.decor > 0 && <Text mt="sm" ta="center" fz="xs" c="dimmed">termasuk biaya hias {rp(t.decor)}</Text>}
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <Text component="dt" fz={11} c="dimmed">{label}</Text>
      <Text component="dd" m={0} fz="lg" ff="heading" c="forest.8" style={{ fontVariantNumeric: "tabular-nums" }}>{value}</Text>
    </div>
  );
}

function PayerBreakdown({ s }: { s: SeserahanState }) {
  const rows = useMemo(() => {
    const m = new Map<string, number>();
    for (const e of s.events.filter((x) => x.isActive)) {
      const t = eventTotals(e, s.items.filter((i) => i.eventId === e.id), s.boxes.filter((b) => b.eventId === e.id));
      m.set(e.payer, (m.get(e.payer) ?? 0) + t.projection);
    }
    return [...m.entries()];
  }, [s]);
  if (rows.length < 2) return null;
  return (
    <Card visibleFrom="lg" p="md" bg="transparent">
      <Text className="eyebrow">Semua rangkaian · per pihak</Text>
      <Stack gap={6} mt="sm">
        {rows.map(([payer, total]) => (
          <Group key={payer} justify="space-between" gap="xs" fz="sm">
            <span>{PAYER_LABEL[payer as SeserahanEvent["payer"]]}</span>
            <Text span fz="sm" style={{ fontVariantNumeric: "tabular-nums" }}>{rp(total)}</Text>
          </Group>
        ))}
      </Stack>
    </Card>
  );
}

// ---------- Toolbar ----------

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "todo", label: "Belum lengkap" },
  { value: "shipping", label: "Nunggu kiriman" },
  { value: "ready", label: "Siap" },
  { value: "surprise", label: "Kejutanku" },
];

function Toolbar({
  view, setView, filter, setFilter, hasSurprise, onAdd,
}: {
  view: View; setView: (v: View) => void; filter: Filter; setFilter: (f: Filter) => void; hasSurprise: boolean; onAdd: () => void;
}) {
  return (
    <Stack gap="sm" mb="md">
      <Group justify="space-between" gap="sm" wrap="nowrap">
        <SegmentedControl
          value={view}
          onChange={(v) => setView(v as View)}
          aria-label="Tampilan"
          radius="xl"
          color="forest"
          data={[
            { value: "list", label: "Daftar belanja" },
            { value: "box", label: "Susunan box" },
          ]}
        />
        <Box visibleFrom="sm">
          <Button variant="primary" onClick={onAdd} leftSection={<IconPlus size={16} />}>Tambah item</Button>
        </Box>
      </Group>
      {view === "list" && (
        <div className="ss-scroll-x" style={{ display: "flex", flexWrap: "wrap" }} role="group" aria-label="Filter">
          {FILTERS.filter((f) => f.value !== "surprise" || hasSurprise).map((f) => (
            <Button
              key={f.value}
              variant={filter === f.value ? "primary" : "ghost"}
              onClick={() => setFilter(f.value)}
              aria-pressed={filter === f.value}
            >
              {f.label}
            </Button>
          ))}
        </div>
      )}
    </Stack>
  );
}

// ---------- Item list ----------

function ItemList({
  s, items, boxes, filter, eventType, onOpen,
}: {
  s: SeserahanState; items: SeserahanItem[]; boxes: SeserahanBox[]; filter: Filter; eventType: SeserahanEvent["type"]; onOpen: (id: string) => void;
}) {
  const hasBoxes = boxes.length > 0;
  const hidden = items.filter((i) => !isVisibleTo(i, s.viewer));
  const visible = items.filter((i) => isVisibleTo(i, s.viewer)).filter((i) => {
    const k = itemStatus(i, hasBoxes).key;
    if (filter === "todo") return k === "rencana" || k === "sebagian";
    if (filter === "shipping") return qtyReceived(i) < qtyBought(i);
    if (filter === "ready") return k === "siap";
    if (filter === "surprise") return i.isSurprise;
    return true;
  });

  const order = CATEGORIES[eventType];
  const cats = [...new Set(visible.map((i) => i.category))].sort(
    (a, b) => (order.indexOf(a) === -1 ? 99 : order.indexOf(a)) - (order.indexOf(b) === -1 ? 99 : order.indexOf(b)),
  );

  return (
    <Stack gap="lg">
      {hidden.length > 0 && filter === "all" && (
        <Paper p="md" radius="lg" bg="beige.1" withBorder style={{ borderStyle: "dashed" }}>
          <Group gap="md" wrap="nowrap">
            <ThemeIcon size={40} radius="md" variant="light" color="rosy"><IconGift size={22} stroke={1.5} /></ThemeIcon>
            <div style={{ minWidth: 0 }}>
              <Text fw={500} fz="sm">{hidden.length} item kejutan dari pasanganmu</Text>
              <Text fz="sm" c="dimmed">{rp(hidden.reduce((sum, i) => sum + itemValue(i), 0))} · ikut dihitung di budget, isinya rahasia</Text>
            </div>
          </Group>
        </Paper>
      )}

      {cats.length === 0 && (
        <Card ta="center" py={40}>
          <ThemeIcon size={48} radius="xl" variant="light" color="moss" mx="auto"><IconCheck size={24} /></ThemeIcon>
          <Text mt="md" fz="lg" ff="heading" c="forest.8">Nggak ada yang nyangkut di sini</Text>
          <Text fz="sm" c="dimmed" mt={4}>Coba filter lain atau tambah item baru.</Text>
        </Card>
      )}

      {cats.map((cat) => {
        const list = visible.filter((i) => i.category === cat);
        const CatIcon = CATEGORY_ICON[cat] ?? CATEGORY_ICON.Lainnya;
        return (
          <div key={cat}>
            <Group gap={8} mb="xs" px={4}>
              <CatIcon size={16} stroke={1.5} color="var(--mantine-color-moss-8)" />
              <Text className="eyebrow">{cat}</Text>
              <Text fz="xs" c="dimmed">· {list.length}</Text>
            </Group>
            <Card p={0}>
              {list.map((it) => (
                <ItemRow key={it.id} item={it} boxes={boxes} onOpen={() => onOpen(it.id)} />
              ))}
            </Card>
          </div>
        );
      })}
    </Stack>
  );
}

function ItemRow({ item, boxes, onOpen }: { item: SeserahanItem; boxes: SeserahanBox[]; onOpen: () => void }) {
  const st = itemStatus(item, boxes.length > 0);
  const box = boxes.find((b) => b.id === item.boxId);
  const bought = qtyBought(item);
  const action = nextAction(item, st.key, !!box, onOpen);

  return (
    <div className="ss-row">
      <UnstyledButton onClick={onOpen} style={{ minWidth: 0 }}>
        <Group gap={6} wrap="nowrap">
          {item.priority === "tinggi" && <IconFlame size={14} color="var(--mantine-color-rosy-6)" aria-label="Prioritas tinggi" />}
          <Text fw={500} truncate>{item.name}</Text>
          {item.isSurprise && <IconEyeOff size={14} color="var(--mantine-color-dimmed)" aria-label="Kejutan" />}
        </Group>
        <Text fz="xs" c="dimmed" truncate mt={2}>
          {item.qty > 1 ? `${item.qty} pcs · ` : ""}
          {box ? box.name : boxes.length ? "Belum masuk box" : ""}
          {item.options.length > 0 && ` · ${item.options.length} opsi`}
          {needsOptionChoice(item) && bought === 0 && " (belum dipilih)"}
        </Text>
      </UnstyledButton>
      <Group justify="space-between" gap="sm" wrap="nowrap">
        <Pill color={STATUS_COLOR[st.key]}>{st.label}</Pill>
        <Text ta="right" fz="sm" style={{ fontVariantNumeric: "tabular-nums" }}>
          {rpShort(itemValue(item))}
          <Text span display="block" fz={10} c="dimmed">{bought ? "dibayar+sisa" : "estimasi"}</Text>
        </Text>
      </Group>
      <Group justify="flex-end">
        {action ? (
          <Button variant="soft" onClick={action.run} leftSection={action.icon}>{action.label}</Button>
        ) : (
          <ThemeIcon size={34} radius="xl" variant="light" color="moss" role="img" aria-label="Selesai"><IconCheck size={18} /></ThemeIcon>
        )}
      </Group>
    </div>
  );
}

function nextAction(item: SeserahanItem, key: string, hasBox: boolean, open: () => void): { label: string; icon: React.ReactNode; run: () => void } | null {
  const sz = 15;
  if (key === "rencana" && needsOptionChoice(item)) return { label: "Pilih produk", icon: <IconClock size={sz} />, run: open };
  if (key === "rencana" || key === "sebagian")
    return { label: "Udah beli", icon: <IconShoppingBag size={sz} />, run: () => { dispatch({ type: "buyRemaining", itemId: item.id, received: false }); toast("Checkout! Tinggal nunggu paket"); } };
  if (key === "dibeli")
    return { label: "Udah sampai", icon: <IconTruckDelivery size={sz} />, run: () => { dispatch({ type: "receiveAll", itemId: item.id }); toast("Paket sampai, cek ukurannya ya"); } };
  if (key === "diterima" && hasBox)
    return { label: "Masuk box", icon: <IconPackage size={sz} />, run: () => { dispatch({ type: "togglePacked", itemId: item.id }); toast("Masuk box!"); } };
  if (key === "diterima") return { label: "Pilih box", icon: <IconInbox size={sz} />, run: open };
  return null;
}

// ---------- Skeleton ----------

function Skeleton() {
  return (
    <Box p={{ base: "md", sm: "xl" }} maw={1180} aria-busy="true" aria-label="Memuat">
      <MSkeleton h={44} w={260} radius="md" />
      <SimpleGrid cols={{ base: 1, sm: 3 }} mt="lg">
        {[0, 1, 2].map((i) => <MSkeleton key={i} h={140} radius="lg" />)}
      </SimpleGrid>
      <MSkeleton h={380} mt="lg" radius="lg" />
    </Box>
  );
}
