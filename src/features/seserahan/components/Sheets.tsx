"use client";

import { Box, Group, Paper, SimpleGrid, Stack, Text, TextInput, Title } from "@mantine/core";
import { useState } from "react";
import { dispatch } from "../store";
import { eventTotals, isVisibleTo, itemStatus, rp } from "../logic";
import {
  DECOR_MODE_LABEL,
  DECOR_STATUS_LABEL,
  EVENT_META,
  EVENT_ORDER,
  PAYER_LABEL,
  PROFILE_GROUPS,
  RELIGION_LABEL,
  SIDE_LABEL,
} from "../constants";
import { NEEDS_VALIDATION } from "../templates";
import type { DecorMode, DecorStatus, Payer, Religion, SeserahanEvent, SeserahanState, Side } from "../types";
import { Button, Field, MoneyInput, Segmented, SelectField, Sheet, Toggle, toast } from "./ui";

// ---------- Box ----------

export function BoxSheet({
  s, event, boxId, onClose, onOpenItem,
}: {
  s: SeserahanState; event: SeserahanEvent; boxId: string; onClose: () => void; onOpenItem: (id: string) => void;
}) {
  const box = s.boxes.find((b) => b.id === boxId);
  const [confirm, setConfirm] = useState(false);
  if (!box) return null;
  const inside = s.items.filter((i) => i.boxId === box.id);
  const notReady = inside.filter((i) => itemStatus(i, true).key !== "siap").length;
  const update = (patch: Partial<typeof box>) => dispatch({ type: "updateBox", id: box.id, patch });
  const perBox = event.decorMode === "per_box" || event.decorMode === "diy";

  function setStatus(v: DecorStatus) {
    if (v === "siap" && notReady > 0 && !confirm) {
      setConfirm(true);
      return;
    }
    setConfirm(false);
    update({ decorStatus: v });
    if (v === "siap") toast(`${box!.name} siap dibawa!`);
  }

  return (
    <Sheet
      open
      onClose={onClose}
      title={box.name}
      subtitle={`${EVENT_META[event.type].label} · ${inside.length} item`}
      footer={
        <Group justify="space-between" gap="sm">
          <Button variant="danger" onClick={() => { dispatch({ type: "removeBox", id: box.id }); toast("Box dihapus, isinya balik ke 'belum masuk box'"); onClose(); }}>
            Hapus box
          </Button>
          <Button variant="primary" onClick={onClose}>Selesai</Button>
        </Group>
      }
    >
      <Stack gap="lg">
        <TextInput id="box-name" label="Nama box" value={box.name} onChange={(e) => update({ name: e.currentTarget.value })} />
        <Field label="Status hias">
          <Segmented label="Status hias" value={box.decorStatus} onChange={setStatus}
            options={(["belum", "proses", "siap"] as DecorStatus[]).map((v) => ({ value: v, label: DECOR_STATUS_LABEL[v] }))} />
        </Field>
        {confirm && (
          <Paper p="sm" radius="md" bg="beige.2">
            <Text fz="sm">Masih ada {notReady} item belum siap di box ini. Tetap tandai siap dibawa?</Text>
            <Group gap="xs" mt="xs">
              <Button onClick={() => setConfirm(false)}>Nggak jadi</Button>
              <Button variant="primary" onClick={() => setStatus("siap")}>Tetap tandai</Button>
            </Group>
          </Paper>
        )}
        <SelectField id="box-pic" label="Dibawa oleh (hari H)" hint="Muncul juga di Checklist Hari H." value={box.carrierPic ?? ""} onChange={(v) => update({ carrierPic: v || null })}
          data={[{ value: "", label: "Belum ada" }, ...s.pics.map((p) => ({ value: p, label: p }))]} />
        {perBox && (
          <SimpleGrid cols={2} style={{ alignItems: "end" }}>
            <MoneyInput id="box-cost" label="Biaya hias" value={box.decorCost} onChange={(v) => update({ decorCost: v })} />
            <Toggle checked={box.decorPaid} onChange={(v) => update({ decorPaid: v })} label="Lunas" />
          </SimpleGrid>
        )}
        <TextInput id="box-notes" label="Catatan" placeholder="mis. tema sage, pita emas" value={box.notes} onChange={(e) => update({ notes: e.currentTarget.value })} />
        <div>
          <Title order={3} fz="lg">Isi box</Title>
          {inside.length === 0 ? (
            <Text fz="sm" c="dimmed" mt="xs">Masih kosong. Masukkan item dari detail item atau tombol &quot;Bagi otomatis&quot;.</Text>
          ) : (
            <Stack gap={6} mt="xs" component="ul" m={0} p={0} style={{ listStyle: "none" }}>
              {inside.map((it) => {
                const show = isVisibleTo(it, s.viewer);
                const st = itemStatus(it, true);
                return (
                  <li key={it.id}>
                    <Paper component="button" type="button" disabled={!show} onClick={() => onOpenItem(it.id)} w="100%" px="sm" py={8} radius="md" withBorder bg="white" style={{ cursor: show ? "pointer" : "default", textAlign: "left" }}>
                      <Group justify="space-between" gap="xs" wrap="nowrap">
                        <Text fz="sm" truncate>{show ? it.name : "Item kejutan"}</Text>
                        <Text fz="xs" c="dimmed">{st.label}</Text>
                      </Group>
                    </Paper>
                  </li>
                );
              })}
            </Stack>
          )}
        </div>
      </Stack>
    </Sheet>
  );
}

// ---------- Pengaturan rangkaian ----------

export function EventSettingsSheet({ open, s, event, onClose }: { open: boolean; s: SeserahanState; event: SeserahanEvent; onClose: () => void }) {
  const [confirmReset, setConfirmReset] = useState(false);
  if (!open) return null;
  const update = (patch: Partial<SeserahanEvent>) => dispatch({ type: "updateEvent", id: event.id, patch });
  const t = eventTotals(event, s.items.filter((i) => i.eventId === event.id), s.boxes.filter((b) => b.eventId === event.id));
  const meta = EVENT_META[event.type];

  return (
    <Sheet open onClose={onClose} title={`Atur ${meta.short.toLowerCase()}`} subtitle={meta.label}
      footer={<Button variant="primary" fullWidth onClick={onClose}>Selesai</Button>}>
      <Stack gap="lg">
        <SimpleGrid cols={2}>
          <TextInput id="ev-date" label="Tanggal" type="date" value={event.date ?? ""} onChange={(e) => update({ date: e.currentTarget.value || null })} />
          <MoneyInput id="ev-target" label="Target budget" value={event.targetBudget} onChange={(v) => update({ targetBudget: v })} />
        </SimpleGrid>
        <Field label="Ditanggung oleh">
          <Segmented label="Ditanggung oleh" value={event.payer} onChange={(payer: Payer) => update({ payer })}
            options={(["pria", "wanita", "bersama"] as Payer[]).map((p) => ({ value: p, label: PAYER_LABEL[p] }))} />
        </Field>
        <Field label="Hias box">
          <Segmented label="Hias box" value={event.decorMode} onChange={(decorMode: DecorMode) => update({ decorMode })}
            options={(["paket", "per_box", "diy", "belum"] as DecorMode[]).map((m) => ({ value: m, label: DECOR_MODE_LABEL[m] }))} />
        </Field>
        {event.decorMode !== "belum" && event.decorMode !== "diy" && (
          <TextInput id="ev-vendor" label="Vendor hias" description="Nanti bisa dipilih dari Vendor Hub (kategori Hiasan Seserahan)." inputWrapperOrder={["label", "input", "description"]}
            placeholder="Nama vendor" value={event.decorVendor} onChange={(e) => update({ decorVendor: e.currentTarget.value })} />
        )}
        {event.decorMode === "paket" && (
          <SimpleGrid cols={2} style={{ alignItems: "end" }}>
            <MoneyInput id="ev-pkg" label="Harga paket" value={event.decorPackagePrice} onChange={(v) => update({ decorPackagePrice: v })} />
            <Toggle checked={event.decorPackagePaid} onChange={(v) => update({ decorPackagePaid: v })} label="Lunas" />
          </SimpleGrid>
        )}
        {(event.decorMode === "per_box" || event.decorMode === "diy") && (
          <Text fz="sm" c="dimmed">Biaya hias diisi di masing-masing box.</Text>
        )}

        <Paper p="md" radius="lg" bg="beige.2">
          <Text className="eyebrow">Masuk ke Budget Planner sebagai</Text>
          <Text mt="xs" fw={500} fz="sm">{meta.label} · {PAYER_LABEL[event.payer]}</Text>
          <Text mt={4} fz="sm" c="dimmed" style={{ fontVariantNumeric: "tabular-nums" }}>
            Plan {rp(event.targetBudget ?? t.projection)} · Actual {rp(t.projection)} · Terbayar {rp(t.spent)}
          </Text>
        </Paper>

        <div>
          <Title order={3} fz="lg">Rangkaian aktif</Title>
          <Stack gap="xs" mt="xs">
            {EVENT_ORDER.map((type) => {
              const ev = s.events.find((e) => e.type === type);
              if (!ev) return null;
              return (
                <Toggle key={type} checked={ev.isActive} label={EVENT_META[type].label}
                  hint={ev.isActive ? undefined : "Disembunyikan, data tetap aman"}
                  onChange={(v) => dispatch({ type: "updateEvent", id: ev.id, patch: { isActive: v } })} />
              );
            })}
          </Stack>
        </div>

        <Paper p="md" radius="lg" bg="transparent" withBorder style={{ borderStyle: "dashed" }}>
          <Text fw={500} fz="sm">Zona coba-coba</Text>
          <Text mt={4} fz="sm" c="dimmed">Data masih tersimpan di browser ini saja (belum ada backend).</Text>
          {confirmReset ? (
            <Group gap="xs" mt="sm">
              <Text fz="sm" w="100%">Semua data seserahan akan dihapus. Lanjut?</Text>
              <Button onClick={() => setConfirmReset(false)}>Batal</Button>
              <Button variant="primary" color="red" onClick={() => { dispatch({ type: "resetToSetup" }); onClose(); }}>Ya, mulai dari nol</Button>
            </Group>
          ) : (
            <Group gap="xs" mt="sm">
              <Button onClick={() => setConfirmReset(true)}>Mulai dari nol</Button>
              <Button onClick={() => { dispatch({ type: "loadDemo" }); toast("Data contoh dimuat"); onClose(); }}>Muat data contoh</Button>
            </Group>
          )}
        </Paper>
      </Stack>
    </Sheet>
  );
}

// ---------- Profil ukuran ----------

export function ProfileSheet({ open, s, initialSide, onClose }: { open: boolean; s: SeserahanState; initialSide: Side; onClose: () => void }) {
  const [side, setSide] = useState<Side>(initialSide);
  if (!open) return null;
  const p = s.profiles[side];
  const update = (patch: Partial<typeof p>) => dispatch({ type: "updateProfile", side, patch });

  return (
    <Sheet open onClose={onClose} title="Profil ukuran" subtitle="Biar nggak salah beli"
      footer={<Button variant="primary" fullWidth onClick={onClose}>Selesai</Button>}>
      <Stack gap="lg">
        <Segmented label="Penerima" value={side} onChange={setSide}
          options={(["cpw", "cpp"] as Side[]).map((x) => ({ value: x, label: s.profiles[x].name || SIDE_LABEL[x] }))} />
        <Text fz="xs" c="dimmed" mt={-8}>
          {side === "cpw" ? "Dipakai untuk seserahan Lamaran & Hari H." : "Dipakai untuk Balasan Seserahan."}
        </Text>
        <SimpleGrid cols={2}>
          <TextInput id="pf-name" label="Nama" value={p.name} onChange={(e) => update({ name: e.currentTarget.value })} />
          <SelectField id="pf-rel" label="Agama" hint="Nanti diambil dari onboarding." value={p.religion} onChange={(v) => update({ religion: v as Religion })}
            data={(Object.keys(RELIGION_LABEL) as Religion[]).map((r) => ({ value: r, label: RELIGION_LABEL[r] }))} />
        </SimpleGrid>
        {NEEDS_VALIDATION.includes(p.religion) && (
          <Paper px="md" py="sm" radius="md" bg="beige.2"><Text fz="xs">Saran item Prayer Set untuk agama ini masih draft.</Text></Paper>
        )}
        {PROFILE_GROUPS.map((g) => (
          <Box key={g.title} component="fieldset" m={0} p={0} style={{ border: 0 }}>
            <Title order={3} fz="lg" component="legend" mb="sm">{g.title}</Title>
            <SimpleGrid cols={2}>
              {g.fields.map((f) => (
                <TextInput key={f.key} id={`pf-${f.key}`} label={f.label} placeholder={f.placeholder} value={p.fields[f.key] ?? ""}
                  onChange={(e) => update({ fields: { ...p.fields, [f.key]: e.currentTarget.value } })} />
              ))}
            </SimpleGrid>
          </Box>
        ))}
      </Stack>
    </Sheet>
  );
}
