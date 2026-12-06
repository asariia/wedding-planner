"use client";

import {
  Accordion,
  Anchor,
  Badge,
  Box,
  Button,
  Card,
  Chip,
  Group,
  Paper,
  Progress,
  RingProgress,
  ScrollArea,
  SegmentedControl,
  Stack,
  Table,
  Text,
  TextInput,
  Textarea,
  ThemeIcon,
  Title,
  UnstyledButton,
} from "@mantine/core";
import {
  IconAlertTriangle,
  IconArrowLeft,
  IconBulb,
  IconExternalLink,
  IconMessageCircle,
  IconStar,
  IconCamera,
  type Icon,
} from "@tabler/icons-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { formatRupiah } from "@/lib/format";
import {
  ADAT,
  AGAMA,
  EVENTS,
  PAY_LABEL,
  STATUS_LABEL,
  dotState,
  sampleNeeds,
  type DotState,
  type EventId,
  type Need,
  type Pay,
  type Status,
} from "./data";
import { EVENT_ICON } from "./icons";
import "./pre-wedding.css";

const TOTAL_TARGET = 24; // contoh: total kebutuhan di mockup. Nanti dihitung dari daftar sungguhan.
const BASE_DONE = 2; // contoh: kebutuhan lain yang sudah selesai di luar data contoh ini.

const DOT_COLOR: Record<DotState, string> = {
  todo: "var(--mantine-color-gray-5)",
  go: "var(--mantine-color-rosy-4)",
  ok: "var(--mantine-color-moss-6)",
};
const DOT_LABEL: Record<DotState, string> = { todo: "Belum mulai", go: "Berjalan", ok: "Selesai dan lunas" };

const REMINDER_STYLE: Record<"ask" | "warn" | "tip", { icon: Icon; label: string; bg: string }> = {
  ask: { icon: IconMessageCircle, label: "Tanyakan", bg: "midnight.0" },
  warn: { icon: IconAlertTriangle, label: "Hati-hati", bg: "rosy.0" },
  tip: { icon: IconBulb, label: "Tips", bg: "beige.2" },
};

function Dot({ state }: { state: DotState }) {
  return <span role="img" aria-label={DOT_LABEL[state]} className="pw-dot" style={{ background: DOT_COLOR[state] }} />;
}

function hLabel(d: number | null) {
  return d === null ? "Selesai" : `H-${d}`;
}

type Answers = {
  events: EventId[];
  agama: string[];
  adat: string[];
  guests: string;
  budget: string;
  city: string;
  date: string;
};

export default function PreWeddingApp() {
  const [answers, setAnswers] = useState<Answers>({
    events: ["foto", "lamaran", "pengajian", "siraman", "akad", "resepsi"],
    agama: ["Islam"],
    adat: ["Jawa"],
    guests: "300",
    budget: "150000000",
    city: "Yogyakarta",
    date: "",
  });
  const [step, setStep] = useState<"setup" | "list">("setup");
  const [needs, setNeeds] = useState<Need[]>(sampleNeeds);
  const [view, setView] = useState<"kartu" | "tabel">("kartu");
  const [openId, setOpenId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Aturan penyesuaian (spec bagian 5): kebutuhan tampil bila acaranya dipilih dan adat yang disyaratkan dipilih.
  const visible = useMemo(
    () => needs.filter((n) => answers.events.includes(n.event) && (!n.adat || answers.adat.includes(n.adat))),
    [needs, answers.events, answers.adat],
  );

  const doneCount = BASE_DONE + visible.filter((n) => n.status === "selesai").length;
  const totalEstimate = visible.reduce((s, n) => s + n.estimate, 0);
  const budget = Number(answers.budget) || 0;
  const weekItems = [...visible]
    .filter((n) => n.status !== "selesai" && n.daysLeft !== null)
    .sort((a, b) => (a.daysLeft ?? 0) - (b.daysLeft ?? 0))
    .slice(0, 3);

  function update(id: string, patch: Partial<Need>) {
    setNeeds((prev) => prev.map((n) => (n.id === id ? { ...n, ...patch } : n)));
  }

  function markDone(n: Need) {
    update(n.id, { status: "selesai", daysLeft: null });
    setToast(`Hore! ${doneCount + 1} kebutuhan beres`);
    setTimeout(() => setToast(null), 2200);
  }

  const open = needs.find((n) => n.id === openId) ?? null;

  if (step === "setup") {
    return <Setup answers={answers} setAnswers={setAnswers} onDone={() => setStep("list")} />;
  }

  if (open) {
    return <Detail need={open} onBack={() => setOpenId(null)} onChange={(patch) => update(open.id, patch)} onDone={() => markDone(open)} />;
  }

  const groups = EVENTS.filter((e) => visible.some((n) => n.event === e.id));
  const pct = Math.round((doneCount / TOTAL_TARGET) * 100);

  return (
    <Box p={{ base: "md", sm: "xl" }} maw={900}>
      <Stack gap="lg">
        <div>
          <Text className="eyebrow">Menuju hari H</Text>
          <Title order={1} fz={{ base: 30, sm: 40 }} fw={300} lts="-0.01em">Pre-Wedding</Title>
          <Text c="dimmed" mt={4}>{answers.agama.concat(answers.adat).join(" + ")} · {answers.guests} tamu · {answers.city}</Text>
        </div>

        {/* Ringkasan */}
        <Card>
          <Group gap="xl" wrap="nowrap" className="pw-hero">
            <RingProgress
              size={128}
              thickness={11}
              roundCaps={pct > 0}
              rootColor="beige.3"
              sections={[{ value: pct, color: "forest" }]}
              aria-label={`${doneCount} dari ${TOTAL_TARGET} kebutuhan selesai`}
              label={
                <Stack gap={0} align="center">
                  <Text fz={26} ff="heading" c="forest.8" lh={1.1}>{doneCount}</Text>
                  <Text fz="xs" c="dimmed">dari {TOTAL_TARGET}</Text>
                </Stack>
              }
            />
            <Stack gap={6} style={{ flex: 1, minWidth: 0 }}>
              <Text fz="lg" ff="heading" c="forest.8">{doneCount} kebutuhan beres, tinggal {TOTAL_TARGET - doneCount} lagi</Text>
              {budget > 0 && (
                <>
                  <Progress value={Math.min(100, (totalEstimate / budget) * 100)} color="rosy" size="md" radius="xl" aria-label="Estimasi terhadap budget" />
                  <Text fz="sm" c="dimmed">Estimasi {formatRupiah(totalEstimate)} dari budget {formatRupiah(budget)}</Text>
                </>
              )}
            </Stack>
          </Group>
        </Card>

        <Paper px="md" py="xs" radius="md" bg="beige.2">
          <Text fz="xs" c="forest.8">
            Data contoh. Belum tersimpan dan belum terhubung ke database.{" "}
            <Anchor component={Link} href="/app/pre-wedding/referensi" fz="xs" fw={600} c="forest.8" underline="always">Buka Referensi</Anchor>
          </Text>
        </Paper>

        {/* Minggu ini */}
        {weekItems.length > 0 && (
          <section>
            <Group justify="space-between" align="baseline" mb="sm">
              <Title order={2} fz="lg">Minggu ini</Title>
              <Text fz="xs" c="dimmed">{weekItems.length} terdekat</Text>
            </Group>
            <Stack gap="xs">
              {weekItems.map((n) => <Row key={n.id} need={n} onOpen={() => setOpenId(n.id)} />)}
            </Stack>
          </section>
        )}

        {/* Semua kebutuhan */}
        <section>
          <Group justify="space-between" align="center" mb="xs" gap="sm">
            <Title order={2} fz="lg">Semua kebutuhan</Title>
            <SegmentedControl
              value={view}
              onChange={(v) => setView(v as "kartu" | "tabel")}
              aria-label="Pilihan tampilan"
              radius="xl"
              color="forest"
              data={[{ value: "kartu", label: "Kartu" }, { value: "tabel", label: "Tabel" }]}
            />
          </Group>
          <Group gap="md" mb="sm" fz="xs" c="dimmed">
            {(["todo", "go", "ok"] as DotState[]).map((d) => (
              <Group key={d} gap={6}><span className="pw-dot pw-dot-sm" style={{ background: DOT_COLOR[d] }} />{DOT_LABEL[d]}</Group>
            ))}
          </Group>

          {view === "kartu" ? (
            <Accordion multiple defaultValue={groups[0] ? [groups[0].id] : []} variant="separated" radius="lg" className="pw-acc">
              {groups.map((g) => {
                const list = visible.filter((n) => n.event === g.id);
                const done = list.filter((n) => n.status === "selesai").length;
                const GIcon = EVENT_ICON[g.id] ?? IconCamera;
                const adat = list.find((n) => n.adat)?.adat;
                return (
                  <Accordion.Item key={g.id} value={g.id}>
                    <Accordion.Control icon={<GIcon size={20} stroke={1.5} color="var(--mantine-color-moss-8)" />}>
                      <Group justify="space-between" gap="xs" pr="xs" wrap="nowrap">
                        <Text fw={500} ff="heading" c="forest.8">{g.label}</Text>
                        <Group gap="xs" wrap="nowrap">
                          {adat && <Badge variant="light" color="midnight" visibleFrom="xs">Karena adat {adat}</Badge>}
                          <Text fz="sm" c="dimmed">{done}/{list.length}</Text>
                        </Group>
                      </Group>
                    </Accordion.Control>
                    <Accordion.Panel>
                      <Stack gap="xs">{list.map((n) => <Row key={n.id} need={n} onOpen={() => setOpenId(n.id)} />)}</Stack>
                    </Accordion.Panel>
                  </Accordion.Item>
                );
              })}
            </Accordion>
          ) : (
            <Card p={0}>
              <ScrollArea>
                <Table miw={700} verticalSpacing="sm" highlightOnHover>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Kebutuhan</Table.Th>
                      <Table.Th>Cari di</Table.Th>
                      <Table.Th>Status</Table.Th>
                      <Table.Th ta="right">Estimasi</Table.Th>
                      <Table.Th ta="right">Terbayar</Table.Th>
                      <Table.Th>Deadline</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {groups.map((g) => (
                      <TableGroup key={g.id} title={g.label} rows={visible.filter((n) => n.event === g.id)} onOpen={setOpenId} />
                    ))}
                  </Table.Tbody>
                </Table>
              </ScrollArea>
            </Card>
          )}
        </section>
      </Stack>

      {toast && (
        <div className="pw-toast" role="status">
          <Paper shadow="md" radius="xl" px="lg" py={10} bg="forest.8" c="beige.2" fz="sm">{toast}</Paper>
        </div>
      )}
    </Box>
  );
}

function Row({ need, onOpen }: { need: Need; onOpen: () => void }) {
  return (
    <UnstyledButton onClick={onOpen} className="pw-row">
      <Group gap="md" wrap="nowrap">
        <Dot state={dotState(need)} />
        <Text fw={500} truncate style={{ flex: 1, minWidth: 0 }}>{need.name}</Text>
        <Text ta="right" fz="sm" style={{ whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>
          {formatRupiah(need.estimate)}
          <Text span display="block" fz="xs" c="dimmed">{need.pay === "lunas" ? "Lunas" : hLabel(need.daysLeft)}</Text>
        </Text>
      </Group>
    </UnstyledButton>
  );
}

function TableGroup({ title, rows, onOpen }: { title: string; rows: Need[]; onOpen: (id: string) => void }) {
  return (
    <>
      <Table.Tr>
        <Table.Td colSpan={6} bg="beige.1"><Text fw={500} ff="heading" c="forest.8">{title}</Text></Table.Td>
      </Table.Tr>
      {rows.map((n) => (
        <Table.Tr key={n.id}>
          <Table.Td>
            <UnstyledButton onClick={() => onOpen(n.id)}>
              <Group gap="xs" wrap="nowrap"><Dot state={dotState(n)} /><Text fw={500} fz="sm">{n.name}</Text></Group>
            </UnstyledButton>
          </Table.Td>
          <Table.Td>{n.searchIn}</Table.Td>
          <Table.Td>{STATUS_LABEL[n.status]} · {PAY_LABEL[n.pay]}</Table.Td>
          <Table.Td ta="right" style={{ whiteSpace: "nowrap" }}>{formatRupiah(n.estimate)}</Table.Td>
          <Table.Td ta="right" style={{ whiteSpace: "nowrap" }}>{formatRupiah(n.paid)}</Table.Td>
          <Table.Td>{hLabel(n.daysLeft)}</Table.Td>
        </Table.Tr>
      ))}
    </>
  );
}

function Detail({
  need,
  onBack,
  onChange,
  onDone,
}: {
  need: Need;
  onBack: () => void;
  onChange: (patch: Partial<Need>) => void;
  onDone: () => void;
}) {
  const event = EVENTS.find((e) => e.id === need.event);
  return (
    <Box p={{ base: "md", sm: "xl" }} maw={820}>
      <Stack gap="lg">
        <div>
          <Button variant="subtle" color="forest" leftSection={<IconArrowLeft size={16} />} onClick={onBack} px={0} mb="xs">{event?.label}</Button>
          <Title order={1} fz={{ base: 28, sm: 36 }} fw={300} lts="-0.01em">{need.name}</Title>
          <Group gap="xs" mt="xs" fz="sm">
            <Dot state={dotState(need)} />
            <Text fz="sm">{STATUS_LABEL[need.status]} · {PAY_LABEL[need.pay]} · {hLabel(need.daysLeft)}</Text>
          </Group>
        </div>

        <Card>
          <Group justify="space-between" align="baseline" gap="xs">
            <Text fz="sm" c="dimmed">Estimasi</Text>
            <Text fz={26} ff="heading" c="forest.8" style={{ fontVariantNumeric: "tabular-nums" }}>{formatRupiah(need.estimate)}</Text>
          </Group>
          <Text fz="xs" c="dimmed">Kisaran contoh. Angka asli menyusul setelah data default disiapkan tim.</Text>

          <Stack gap="lg" mt="lg">
            <div>
              <Text fw={500} fz="sm" mb="xs">Status</Text>
              <Chip.Group multiple={false} value={need.status} onChange={(v) => onChange({ status: v as Status })}>
                <Group gap={8}>
                  {(Object.keys(STATUS_LABEL) as Status[]).map((s) => (
                    <Chip key={s} value={s} variant="outline" color="forest" radius="xl">{STATUS_LABEL[s]}</Chip>
                  ))}
                </Group>
              </Chip.Group>
            </div>
            <div>
              <Text fw={500} fz="sm" mb="xs">Pembayaran</Text>
              <Chip.Group
                multiple={false}
                value={need.pay}
                onChange={(v) => {
                  const p = v as Pay;
                  onChange({ pay: p, paid: p === "lunas" ? need.estimate : p === "belum" ? 0 : need.paid });
                }}
              >
                <Group gap={8}>
                  {(Object.keys(PAY_LABEL) as Pay[]).map((p) => (
                    <Chip key={p} value={p} variant="outline" color="forest" radius="xl">{PAY_LABEL[p]}</Chip>
                  ))}
                </Group>
              </Chip.Group>
              <Text mt="xs" fz="sm" c="dimmed">Terbayar: {formatRupiah(need.paid)}</Text>
            </div>
            {need.status !== "selesai" && (
              <Box><Button onClick={onDone}>Tandai selesai</Button></Box>
            )}
          </Stack>
        </Card>

        <section>
          <Group justify="space-between" align="baseline" mb="sm">
            <Title order={2} fz="lg">Cari di mana?</Title>
            <Text fz="xs" c="dimmed">Jenis: {need.searchIn}</Text>
          </Group>
          {need.recs.length === 0 ? (
            <Paper p="md" radius="lg" bg="transparent" withBorder style={{ borderStyle: "dashed" }}>
              <Text fz="sm" c="dimmed">Belum ada rekomendasi untuk kebutuhan ini.</Text>
            </Paper>
          ) : (
            <ScrollArea type="never">
              <Group gap="md" wrap="nowrap" align="stretch">
                {need.recs.map((r) => (
                  <Card key={r.name} w={230} p="md" style={{ flex: "none" }}>
                    <Stack gap="sm" h="100%">
                      <ThemeIcon size={40} radius="xl" variant="light" color={r.source === "kamu" ? "beige" : "midnight"}>
                        {r.source === "kamu" ? <IconStar size={20} stroke={1.5} /> : <IconCamera size={20} stroke={1.5} />}
                      </ThemeIcon>
                      <div>
                        <Text fw={500}>{r.name}</Text>
                        <Text fz="xs" c="dimmed">{r.source === "tim" ? "Rekomendasi tim" : "Disimpan kamu"} · {r.platform}</Text>
                      </div>
                      <Button component="a" href={r.url} target="_blank" rel="noreferrer" mt="auto" rightSection={<IconExternalLink size={14} />} size="sm">
                        Buka {r.platform}
                      </Button>
                    </Stack>
                  </Card>
                ))}
              </Group>
            </ScrollArea>
          )}
        </section>

        {need.reminders.length > 0 && (
          <section>
            <Title order={2} fz="lg" mb="sm">Pengingat untuk kebutuhan ini</Title>
            <Stack gap="xs">
              {need.reminders.map((r) => {
                const s = REMINDER_STYLE[r.kind];
                return (
                  <Paper key={r.text} px="md" py="sm" radius="md" bg={s.bg}>
                    <Group gap="sm" wrap="nowrap" align="flex-start">
                      <s.icon size={20} stroke={1.5} color="var(--mantine-color-forest-8)" style={{ flex: "none", marginTop: 2 }} />
                      <div>
                        <Text className="eyebrow" c="forest.8" mb={2}>{s.label}</Text>
                        <Text fz="sm" c="forest.8">{r.text}</Text>
                      </div>
                    </Group>
                  </Paper>
                );
              })}
            </Stack>
            {need.guide && (
              <Anchor component={Link} href={`/app/pre-wedding/referensi/${need.guide}`} fz="sm" c="rosy.8" mt="sm" display="inline-block">
                Baca panduan lengkap →
              </Anchor>
            )}
          </section>
        )}

        <Card>
          <Textarea
            label="Catatan kamu"
            labelProps={{ fz: "lg", ff: "heading", c: "forest.8", fw: 500 }}
            value={need.note}
            onChange={(e) => onChange({ note: e.currentTarget.value })}
            placeholder="Tulis catatanmu sendiri di sini"
            autosize
            minRows={3}
          />
        </Card>
      </Stack>
    </Box>
  );
}

function Setup({ answers, setAnswers, onDone }: { answers: Answers; setAnswers: (a: Answers) => void; onDone: () => void }) {
  const valid = answers.events.length > 0 && answers.agama.length > 0 && Number(answers.guests) > 0 && answers.city.trim() !== "";

  return (
    <Box p={{ base: "md", sm: "xl" }} maw={680}>
      <Text className="eyebrow">Mulai dari sini</Text>
      <Title order={1} fz={{ base: 28, sm: 36 }} fw={300} lts="-0.01em">Ceritakan rencana pernikahanmu</Title>
      <Text c="dimmed" mt={4} mb="lg">Jawabanmu dipakai untuk menyusun daftar kebutuhan yang cocok. Semuanya bisa diubah nanti.</Text>

      <Card>
        <Stack gap="xl">
          <div>
            <Text fw={500} mb="xs">1. Acara apa saja yang akan diadakan? <Text span c="dimmed" fw={400}>(pilih beberapa)</Text></Text>
            <Chip.Group multiple value={answers.events} onChange={(v) => setAnswers({ ...answers, events: v as EventId[] })}>
              <Group gap={8}>
                {EVENTS.map((e) => {
                  const EIcon = EVENT_ICON[e.id] ?? IconCamera;
                  return (
                    <Chip key={e.id} value={e.id} variant="outline" color="forest" radius="xl" icon={<EIcon size={14} />}>{e.label}</Chip>
                  );
                })}
              </Group>
            </Chip.Group>
          </div>

          <div>
            <Text fw={500} mb="xs">2. Agama dan adat <Text span c="dimmed" fw={400}>(boleh lebih dari satu)</Text></Text>
            <Chip.Group multiple value={answers.agama} onChange={(v) => setAnswers({ ...answers, agama: v })}>
              <Group gap={8}>{AGAMA.map((a) => <Chip key={a} value={a} variant="outline" color="forest" radius="xl">{a}</Chip>)}</Group>
            </Chip.Group>
            <Chip.Group multiple value={answers.adat} onChange={(v) => setAnswers({ ...answers, adat: v })}>
              <Group gap={8} mt="xs">{ADAT.map((a) => <Chip key={a} value={a} variant="outline" color="forest" radius="xl">{a}</Chip>)}</Group>
            </Chip.Group>
          </div>

          <TextInput id="guests" label="3. Perkiraan jumlah tamu" inputMode="numeric" value={answers.guests} onChange={(e) => setAnswers({ ...answers, guests: e.currentTarget.value.replace(/\D/g, "") })} />
          <TextInput
            id="budget"
            label="4. Total budget (Rp)"
            description="Boleh dilewati."
            inputWrapperOrder={["label", "input", "description"]}
            inputMode="numeric"
            leftSection={<Text fz="sm" c="dimmed">Rp</Text>}
            leftSectionWidth={40}
            value={answers.budget}
            onChange={(e) => setAnswers({ ...answers, budget: e.currentTarget.value.replace(/\D/g, "") })}
          />
          <TextInput id="city" label="5. Kota atau daerah" value={answers.city} onChange={(e) => setAnswers({ ...answers, city: e.currentTarget.value })} />
          <TextInput
            id="date"
            type="date"
            label="6. Tanggal pernikahan"
            description="Kosongkan bila belum tahu."
            inputWrapperOrder={["label", "input", "description"]}
            maw={240}
            value={answers.date}
            onChange={(e) => setAnswers({ ...answers, date: e.currentTarget.value })}
          />

          <Button size="md" fullWidth disabled={!valid} onClick={onDone}>Susun daftar saya</Button>
        </Stack>
      </Card>
    </Box>
  );
}

