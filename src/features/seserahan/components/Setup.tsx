"use client";

import { Box, Card, Checkbox, Group, Paper, SimpleGrid, Stack, Text, TextInput, ThemeIcon, Title, UnstyledButton } from "@mantine/core";
import { IconCheck } from "@tabler/icons-react";
import { useState } from "react";
import { dispatch, type SetupInput } from "../store";
import { rp } from "../logic";
import { CATEGORY_ICON, DECOR_MODE_LABEL, EVENT_META, EVENT_ORDER, RELIGION_LABEL } from "../constants";
import { NEEDS_VALIDATION, templateFor } from "../templates";
import type { DecorMode, EventType, Religion, SeserahanState, Side } from "../types";
import { Button, Field, MoneyInput, Segmented, SelectField, toast } from "./ui";

interface EvCfg {
  on: boolean;
  date: string;
  target: number | null;
  boxCount: number;
  decorMode: DecorMode;
}

const BOX_CHOICES = [0, 5, 7, 9, 11];

export function SetupScreen({ state }: { state: SeserahanState }) {
  const [cfg, setCfg] = useState<Record<EventType, EvCfg>>({
    lamaran: { on: false, date: "", target: null, boxCount: 5, decorMode: "belum" },
    hari_h: { on: true, date: "", target: null, boxCount: 9, decorMode: "belum" },
    balasan: { on: false, date: "", target: null, boxCount: 5, decorMode: "belum" },
  });
  const [religion, setReligion] = useState<Record<Side, Religion>>({
    cpw: state.profiles.cpw.religion,
    cpp: state.profiles.cpp.religion,
  });
  const [names, setNames] = useState<Record<Side, string>>({ cpw: state.profiles.cpw.name, cpp: state.profiles.cpp.name });
  const [excluded, setExcluded] = useState<Set<string>>(new Set());

  const set = (t: EventType, patch: Partial<EvCfg>) => setCfg((c) => ({ ...c, [t]: { ...c[t], ...patch } }));
  const selected = EVENT_ORDER.filter((t) => cfg[t].on);
  const sides = new Set(selected.map((t) => EVENT_META[t].side));

  function submit() {
    const input: SetupInput = {
      religion,
      names,
      events: selected.map((t) => ({
        type: t,
        date: cfg[t].date || null,
        targetBudget: cfg[t].target,
        boxCount: cfg[t].boxCount,
        decorMode: cfg[t].decorMode,
        templateNames: templateFor(t, religion.cpw, religion.cpp)
          .map((x) => x.category + "|" + x.name)
          .filter((k) => !excluded.has(t + ":" + k)),
      })),
    };
    dispatch({ type: "setup", input });
    toast("Seserahan siap di-track!");
  }

  return (
    <Box p={{ base: "md", sm: "xl" }} pb={120} maw={820}>
      <Text className="eyebrow">Mulai dari sini</Text>
      <Title order={1} fz={{ base: 30, sm: 40 }} fw={300} lts="-0.01em">Siapkan seserahan</Title>
      <Text c="dimmed" mt={4} maw={560}>Kurang dari 2 menit. Semua bisa diubah nanti, jadi santai aja.</Text>

      {/* 1. Rangkaian */}
      <Step n={1} title="Rangkaian apa aja?">
        <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
          {EVENT_ORDER.map((t) => {
            const m = EVENT_META[t];
            const on = cfg[t].on;
            return (
              <UnstyledButton key={t} aria-pressed={on} onClick={() => set(t, { on: !on })} display="block">
                <Card className="ss-card" data-active={on || undefined} p="lg" h="100%" bg={on ? `${m.color}.0` : undefined}>
                  <Group justify="space-between" mb="md">
                    <ThemeIcon size={40} radius="md" variant="light" color={m.color}><m.icon size={22} stroke={1.5} /></ThemeIcon>
                    <ThemeIcon size={24} radius="xl" variant={on ? "filled" : "outline"} color="forest" aria-hidden>{on ? <IconCheck size={14} /> : null}</ThemeIcon>
                  </Group>
                  <Text fz="lg" fw={500} ff="heading" c="forest.8" lh={1.2}>{m.short}</Text>
                  <Text fz="xs" c="dimmed" mt={2}>{m.from} → {m.to}</Text>
                </Card>
              </UnstyledButton>
            );
          })}
        </SimpleGrid>
      </Step>

      {/* 2. Detail per rangkaian */}
      {selected.length > 0 && (
        <Step n={2} title="Detail tiap rangkaian">
          <Stack gap="md">
            {selected.map((t) => {
              const c = cfg[t];
              return (
                <Card key={t}>
                  <Title order={3} fz="lg" mb="md">{EVENT_META[t].label}</Title>
                  <Stack gap="md">
                    <SimpleGrid cols={{ base: 1, sm: 2 }}>
                      <TextInput id={`su-date-${t}`} label="Tanggal" type="date" value={c.date} onChange={(e) => set(t, { date: e.currentTarget.value })}
                        description={t === "lamaran" ? "Nanti otomatis dari menu Lamaran." : "Nanti otomatis dari tanggal nikah."} inputWrapperOrder={["label", "input", "description"]} />
                      <MoneyInput id={`su-target-${t}`} label="Target budget (opsional)" value={c.target} onChange={(v) => set(t, { target: v })} />
                    </SimpleGrid>
                    <Field label="Jumlah box / nampan">
                      <Segmented label="Jumlah box" value={String(c.boxCount)} onChange={(v) => set(t, { boxCount: Number(v) })}
                        options={[...new Set([...BOX_CHOICES, c.boxCount])].sort((a, b) => a - b).map((n) => ({ value: String(n), label: n === 0 ? "Tanpa box / belum tahu" : `${n} box` }))} />
                    </Field>
                    {c.boxCount > 0 && (
                      <Field label="Hias box">
                        <Segmented label="Hias box" value={c.decorMode} onChange={(v: DecorMode) => set(t, { decorMode: v })}
                          options={(["paket", "per_box", "diy", "belum"] as DecorMode[]).map((m) => ({ value: m, label: DECOR_MODE_LABEL[m] }))} />
                      </Field>
                    )}
                  </Stack>
                </Card>
              );
            })}
          </Stack>
        </Step>
      )}

      {/* 3. Penerima */}
      {selected.length > 0 && (
        <Step n={3} title="Siapa penerimanya?" sub="Isi Prayer Set ngikutin agama penerima, jadi pasangan beda agama juga aman.">
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
            {(["cpw", "cpp"] as Side[]).filter((x) => sides.has(x)).map((x) => (
              <Card key={x} bg={x === "cpw" ? "rosy.0" : "midnight.0"}>
                <Stack gap="md">
                  <Text fw={500} ff="heading" c="forest.8">{x === "cpw" ? "Calon pengantin wanita" : "Calon pengantin pria"}</Text>
                  <TextInput id={`su-name-${x}`} label="Nama" value={names[x]} onChange={(e) => setNames((n) => ({ ...n, [x]: e.currentTarget.value }))} />
                  <SelectField id={`su-rel-${x}`} label="Agama" value={religion[x]} onChange={(v) => setReligion((r) => ({ ...r, [x]: v as Religion }))}
                    data={(Object.keys(RELIGION_LABEL) as Religion[]).map((r) => ({ value: r, label: RELIGION_LABEL[r] }))} />
                </Stack>
              </Card>
            ))}
          </SimpleGrid>
        </Step>
      )}

      {/* 4. Template */}
      {selected.length > 0 && (
        <Step n={4} title="Mulai dari template" sub="Buang centang yang nggak perlu. Harga = estimasi awal, bisa diubah.">
          <Stack gap="md">
            {selected.map((t) => {
              const tpl = templateFor(t, religion.cpw, religion.cpp);
              const included = tpl.filter((x) => !excluded.has(`${t}:${x.category}|${x.name}`));
              const total = included.reduce((s, x) => s + x.qty * x.est, 0);
              const rel = religion[EVENT_META[t].side];
              return (
                <Card key={t}>
                  <Group justify="space-between" align="baseline" gap="xs">
                    <Title order={3} fz="lg">{EVENT_META[t].short}</Title>
                    <Text fz="sm" c="dimmed" style={{ fontVariantNumeric: "tabular-nums" }}>{included.length} item · ±{rp(total)}</Text>
                  </Group>
                  {t !== "lamaran" && rel === "tidak_diisi" && (
                    <Paper mt="sm" px="md" py="xs" radius="md" bg="beige.2"><Text fz="xs">Agama penerima belum diisi, jadi Prayer Set kosong dulu.</Text></Paper>
                  )}
                  {t !== "lamaran" && NEEDS_VALIDATION.includes(rel) && (
                    <Paper mt="sm" px="md" py="xs" radius="md" bg="beige.2"><Text fz="xs">Saran Prayer Set untuk {RELIGION_LABEL[rel]} masih draft, cek lagi ya.</Text></Paper>
                  )}
                  <SimpleGrid cols={{ base: 1, sm: 2 }} spacing={8} mt="md" component="ul" m={0} p={0} style={{ listStyle: "none" }}>
                    {tpl.map((x) => {
                      const k = `${t}:${x.category}|${x.name}`;
                      const on = !excluded.has(k);
                      const CatIcon = CATEGORY_ICON[x.category] ?? CATEGORY_ICON.Lainnya;
                      return (
                        <li key={k}>
                          <Paper withBorder radius="md" px="sm" py={8} bg={on ? "beige.0" : "transparent"} style={{ opacity: on ? 1 : 0.5 }}>
                            <Checkbox
                              color="forest"
                              checked={on}
                              onChange={() => setExcluded((e) => { const n = new Set(e); if (on) n.add(k); else n.delete(k); return n; })}
                              label={
                                <Group gap={8} wrap="nowrap" justify="space-between" w="100%">
                                  <Group gap={8} wrap="nowrap" style={{ minWidth: 0 }}>
                                    <CatIcon size={15} color="var(--mantine-color-moss-8)" style={{ flex: "none" }} />
                                    <Text fz="sm" truncate>{x.name}{x.qty > 1 ? ` ×${x.qty}` : ""}</Text>
                                  </Group>
                                  <Text fz="xs" c="dimmed" style={{ fontVariantNumeric: "tabular-nums", flex: "none" }}>{rp(x.est * x.qty)}</Text>
                                </Group>
                              }
                              styles={{ body: { alignItems: "center" }, labelWrapper: { flex: 1, minWidth: 0 }, label: { width: "100%" } }}
                            />
                          </Paper>
                        </li>
                      );
                    })}
                  </SimpleGrid>
                </Card>
              );
            })}
          </Stack>
        </Step>
      )}

      <div className="ss-setup-bar">
        <Group justify="space-between" gap="sm" maw={820} mx="auto">
          <Button onClick={() => { dispatch({ type: "loadDemo" }); toast("Data contoh dimuat"); }}>Pakai data contoh aja</Button>
          <Button variant="primary" disabled={!selected.length} onClick={submit}>Bikin seserahan</Button>
        </Group>
      </div>
    </Box>
  );
}

function Step({ n, title, sub, children }: { n: number; title: string; sub?: string; children: React.ReactNode }) {
  return (
    <Box component="section" mt={40}>
      <Group gap="md" mb="md" align="flex-start" wrap="nowrap">
        <ThemeIcon size={32} radius="xl" color="forest" ff="heading">{n}</ThemeIcon>
        <div>
          <Title order={2} fz="xl">{title}</Title>
          {sub && <Text fz="sm" c="dimmed" mt={2}>{sub}</Text>}
        </div>
      </Group>
      {children}
    </Box>
  );
}
