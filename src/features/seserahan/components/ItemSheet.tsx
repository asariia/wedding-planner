"use client";

import { Anchor, Group, Paper, SimpleGrid, Stack, Text, TextInput, Textarea, Title } from "@mantine/core";
import { IconRulerMeasure } from "@tabler/icons-react";
import { useState } from "react";
import { dispatch, newItem } from "../store";
import {
  canBePacked,
  formatDate,
  isVisibleTo,
  itemActual,
  itemEstimate,
  itemStatus,
  itemValue,
  needsOptionChoice,
  nextId,
  qtyBought,
  qtyReceived,
  rp,
  todayISO,
  unitPlan,
} from "../logic";
import { CATEGORIES, CATEGORY_ICON, EVENT_META, PRIORITY_LABEL, PROFILE_GROUPS, STATUS_COLOR } from "../constants";
import type { ItemOption, Priority, PurchaseStatus, SeserahanBox, SeserahanEvent, SeserahanItem, SeserahanState } from "../types";
import { Button, Field, MoneyInput, Pill, Segmented, SelectField, Sheet, Stepper, Toggle, toast } from "./ui";

export function ItemSheet({
  open, itemId, s, event, boxes, onClose, onCreated,
}: {
  open: boolean;
  itemId: string | null;
  s: SeserahanState;
  event: SeserahanEvent;
  boxes: SeserahanBox[];
  onClose: () => void;
  onCreated: (id: string) => void;
}) {
  const item = itemId ? s.items.find((i) => i.id === itemId) ?? null : null;
  if (!open) return null;
  if (item && !isVisibleTo(item, s.viewer)) return null;
  return item ? (
    <ItemDetail s={s} item={item} event={event} boxes={boxes} onClose={onClose} />
  ) : (
    <NewItem s={s} event={event} boxes={boxes} onClose={onClose} onCreated={onCreated} />
  );
}

function categoriesFor(s: SeserahanState, event: SeserahanEvent) {
  const custom = s.items.filter((i) => i.eventId === event.id).map((i) => i.category);
  return [...new Set([...CATEGORIES[event.type], ...custom])];
}

// ---------- Tambah item ----------

const PRIORITY_OPTIONS = (["tinggi", "sedang", "rendah"] as Priority[]).map((p) => ({ value: p, label: PRIORITY_LABEL[p] }));

function NewItem({
  s, event, boxes, onClose, onCreated,
}: {
  s: SeserahanState; event: SeserahanEvent; boxes: SeserahanBox[]; onClose: () => void; onCreated: (id: string) => void;
}) {
  const cats = categoriesFor(s, event);
  const [name, setName] = useState("");
  const [category, setCategory] = useState(cats[0]);
  const [customCat, setCustomCat] = useState("");
  const [qty, setQty] = useState(1);
  const [est, setEst] = useState<number | null>(null);
  const [priority, setPriority] = useState<Priority>("sedang");
  const [boxId, setBoxId] = useState("");
  const [surprise, setSurprise] = useState(false);

  const finalCat = category === "__new" ? customCat.trim() : category;
  const valid = name.trim() && finalCat;

  function submit() {
    if (!valid) return;
    const it = newItem(
      event.id,
      { name: name.trim(), category: finalCat, qty, estUnitPrice: est, priority, boxId: boxId || null, isSurprise: surprise },
      s.viewer,
    );
    dispatch({ type: "saveItem", item: it });
    toast(surprise ? "Item kejutan aman tersimpan" : "Item ditambahkan");
    onCreated(it.id);
  }

  return (
    <Sheet
      open
      onClose={onClose}
      title="Tambah item"
      subtitle={EVENT_META[event.type].label}
      footer={<Button variant="primary" fullWidth disabled={!valid} onClick={submit}>Tambah ke daftar</Button>}
    >
      <form onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <Stack gap="md">
          <TextInput id="new-name" label="Nama item" data-autofocus placeholder="mis. Sepatu flat" value={name} onChange={(e) => setName(e.currentTarget.value)} />
          <Field label="Kategori">
            <Segmented
              label="Kategori"
              value={category}
              onChange={setCategory}
              options={[...cats.map((c) => ({ value: c, label: c })), { value: "__new", label: "+ Kategori baru" }]}
            />
            {category === "__new" && (
              <TextInput id="new-cat" mt="xs" placeholder="Nama kategori" aria-label="Nama kategori baru" value={customCat} onChange={(e) => setCustomCat(e.currentTarget.value)} />
            )}
          </Field>
          <SimpleGrid cols={2}>
            <Stepper label="Qty" value={qty} onChange={setQty} />
            <MoneyInput id="new-est" label="Estimasi / pcs" value={est} onChange={setEst} />
          </SimpleGrid>
          <Field label="Prioritas">
            <Segmented label="Prioritas" value={priority} onChange={setPriority} options={PRIORITY_OPTIONS} />
          </Field>
          {boxes.length > 0 && (
            <SelectField
              id="new-box"
              label="Box (opsional)"
              value={boxId}
              onChange={setBoxId}
              data={[{ value: "", label: "Nanti aja" }, ...boxes.map((b) => ({ value: b.id, label: b.name }))]}
            />
          )}
          <Toggle checked={surprise} onChange={setSurprise} label="Kejutan buat pasangan" hint="Pasangan cuma lihat '1 item kejutan' + harganya ikut total." />
        </Stack>
      </form>
    </Sheet>
  );
}

// ---------- Detail item ----------

function ItemDetail({ s, item, event, boxes, onClose }: { s: SeserahanState; item: SeserahanItem; event: SeserahanEvent; boxes: SeserahanBox[]; onClose: () => void }) {
  const st = itemStatus(item, boxes.length > 0);
  const bought = qtyBought(item);
  const received = qtyReceived(item);
  const update = (patch: Partial<SeserahanItem>) => dispatch({ type: "updateItem", id: item.id, patch });
  const isOwner = item.createdBy === s.viewer;
  const [confirmDelete, setConfirmDelete] = useState(false);
  const CatIcon = CATEGORY_ICON[item.category] ?? CATEGORY_ICON.Lainnya;

  return (
    <Sheet
      open
      onClose={onClose}
      title={item.name || "Tanpa nama"}
      subtitle={
        <Group gap="xs">
          <Pill color={STATUS_COLOR[st.key]}>{st.label}</Pill>
          <Group gap={4}><CatIcon size={14} /><span>{item.category}</span></Group>
        </Group>
      }
      footer={
        confirmDelete ? (
          <Group justify="space-between" gap="sm">
            <Text fz="sm">Yakin hapus item ini?</Text>
            <Group gap="xs">
              <Button onClick={() => setConfirmDelete(false)}>Batal</Button>
              <Button variant="primary" color="red" onClick={() => { dispatch({ type: "removeItem", id: item.id }); toast("Item dihapus"); onClose(); }}>Hapus</Button>
            </Group>
          </Group>
        ) : (
          <Group justify="space-between" gap="sm">
            <Button variant="danger" onClick={() => setConfirmDelete(true)}>Hapus item</Button>
            <Button variant="primary" onClick={onClose}>Selesai</Button>
          </Group>
        )
      }
    >
      <Stack gap="xl">
        {/* Angka */}
        <div>
          <Paper p="md" radius="lg" bg="beige.1">
            <SimpleGrid cols={3} ta="center">
              <Mini label="Nilai" value={rp(itemValue(item))} />
              <Mini label="Dibayar" value={rp(itemActual(item))} />
              <Mini label="Dibeli" value={`${bought}/${item.qty}`} />
            </SimpleGrid>
          </Paper>
          {bought >= item.qty && item.estUnitPrice ? (
            <Text ta="center" fz="xs" c="dimmed" mt={8}>
              {itemEstimate(item) - itemActual(item) >= 0
                ? `Hemat ${rp(itemEstimate(item) - itemActual(item))} dari estimasi`
                : `Lebih ${rp(itemActual(item) - itemEstimate(item))} dari estimasi`}
            </Text>
          ) : null}
        </div>

        <SizePeek s={s} event={event} />

        {/* Detail */}
        <Section title="Detail">
          <TextInput id="it-name" label="Nama item" value={item.name} onChange={(e) => update({ name: e.currentTarget.value })} />
          <SimpleGrid cols={2}>
            <Stepper label="Qty dibutuhkan" value={item.qty} onChange={(qty) => update({ qty })} />
            <MoneyInput id="it-est" label="Estimasi / pcs" value={item.estUnitPrice} onChange={(v) => update({ estUnitPrice: v })} />
          </SimpleGrid>
          <SelectField id="it-cat" label="Kategori" value={item.category} onChange={(v) => update({ category: v })} data={categoriesFor(s, event).map((c) => ({ value: c, label: c }))} />
          <Field label="Prioritas">
            <Segmented label="Prioritas" value={item.priority} onChange={(priority) => update({ priority })} options={PRIORITY_OPTIONS} />
          </Field>
          <Textarea id="it-notes" label="Catatan" autosize minRows={2} placeholder="mis. warna sage, jangan yang glossy" value={item.notes} onChange={(e) => update({ notes: e.currentTarget.value })} />
          {isOwner ? (
            <Toggle checked={item.isSurprise} onChange={(v) => update({ isSurprise: v })} label="Kejutan buat pasangan" hint="Hanya kamu yang bisa lihat detailnya." />
          ) : null}
        </Section>

        <Options item={item} />
        <Purchases s={s} item={item} />

        {/* Box */}
        {boxes.length > 0 && (
          <Section title="Box">
            <SelectField
              id="it-box"
              ariaLabel="Box"
              value={item.boxId ?? ""}
              onChange={(v) => update({ boxId: v || null })}
              data={[{ value: "", label: "Belum masuk box" }, ...boxes.map((b) => ({ value: b.id, label: b.name }))]}
            />
            <Toggle
              checked={item.packed}
              onChange={(v) => {
                if (v && !canBePacked(item)) {
                  toast(item.boxId ? "Tunggu semua barang diterima dulu ya" : "Pilih box-nya dulu");
                  return;
                }
                update({ packed: v });
                if (v) toast("Masuk box!");
              }}
              label="Sudah masuk box"
              hint={canBePacked(item) ? "Barang lengkap & box sudah dipilih." : `Butuh: ${received < item.qty ? `diterima ${received}/${item.qty}` : ""}${received < item.qty && !item.boxId ? " + " : ""}${!item.boxId ? "pilih box" : ""}`}
            />
          </Section>
        )}
      </Stack>
    </Sheet>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ minWidth: 0 }}>
      <Text fz={11} c="dimmed">{label}</Text>
      <Text fz="md" ff="heading" c="forest.8" truncate style={{ fontVariantNumeric: "tabular-nums" }}>{value}</Text>
    </div>
  );
}

function Section({ title, aside, children }: { title: string; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <Stack gap="sm" component="section">
      <Group justify="space-between" align="baseline" gap="xs">
        <Title order={3} fz="lg">{title}</Title>
        {aside && <Text fz="xs" c="dimmed">{aside}</Text>}
      </Group>
      {children}
    </Stack>
  );
}

function Note({ children }: { children: React.ReactNode }) {
  return <Paper px="md" py="sm" radius="md" bg="beige.2"><Text fz="sm" c="forest.8">{children}</Text></Paper>;
}

function SizePeek({ s, event }: { s: SeserahanState; event: SeserahanEvent }) {
  const side = EVENT_META[event.type].side;
  const p = s.profiles[side];
  const all = PROFILE_GROUPS.flatMap((g) => g.fields);
  const filled = all.filter((f) => p.fields[f.key]);
  if (!filled.length) return null;
  return (
    <Paper component="details" p="md" radius="lg" bg="midnight.0">
      <Text component="summary" fz="sm" fw={500} style={{ cursor: "pointer", listStyle: "none" }}>
        <Group gap={8} component="span" display="inline-flex"><IconRulerMeasure size={16} />Contekan ukuran {p.name || (side === "cpw" ? "CPW" : "CPP")}</Group>
      </Text>
      <Group gap={6} mt="sm">
        {filled.map((f) => (
          <Paper key={f.key} component="span" px="sm" py={2} radius="xl" bg="white" fz="xs">{f.label}: <b>{p.fields[f.key]}</b></Paper>
        ))}
      </Group>
    </Paper>
  );
}

// ---------- Opsi produk ----------

function Options({ item }: { item: SeserahanItem }) {
  const [adding, setAdding] = useState(false);
  const setOptions = (options: ItemOption[]) => dispatch({ type: "updateItem", id: item.id, patch: { options } });

  return (
    <Section title="Opsi produk" aside={`${item.options.length}/3`}>
      {needsOptionChoice(item) && <Note>Pilih satu dulu sebelum checkout.</Note>}
      {item.options.length === 0 && !adding && (
        <Text fz="sm" c="dimmed">Masih galau? Simpan sampai 3 kandidat produk buat dibandingin.</Text>
      )}
      <Stack gap="xs" component="ul" m={0} p={0} style={{ listStyle: "none" }}>
        {item.options.map((o) => (
          <Paper key={o.id} component="li" p="sm" radius="md" withBorder bg="white" style={o.isChosen ? { borderColor: "var(--mantine-color-forest-8)" } : undefined}>
            <Group justify="space-between" align="flex-start" wrap="nowrap" gap="xs">
              <div style={{ minWidth: 0 }}>
                <Text fw={500}>{o.label}</Text>
                <Text fz="sm" style={{ fontVariantNumeric: "tabular-nums" }}>{o.unitPrice !== null ? rp(o.unitPrice) : "Harga?"} <Text span c="dimmed">/ pcs</Text></Text>
                {o.notes && <Text fz="xs" c="dimmed" mt={2}>{o.notes}</Text>}
                {o.url && <Anchor href={o.url} target="_blank" rel="noopener noreferrer" fz="xs" c="rosy.8" mt={4} display="inline-block">Buka link ↗</Anchor>}
              </div>
              <Stack gap={4} align="flex-end" style={{ flex: "none" }}>
                <Button
                  variant={o.isChosen ? "primary" : "soft"}
                  aria-pressed={o.isChosen}
                  onClick={() => setOptions(item.options.map((x) => ({ ...x, isChosen: x.id === o.id ? !o.isChosen : false })))}
                >
                  {o.isChosen ? "Dipilih" : "Pilih ini"}
                </Button>
                <Button variant="danger" onClick={() => setOptions(item.options.filter((x) => x.id !== o.id))}>Hapus</Button>
              </Stack>
            </Group>
          </Paper>
        ))}
      </Stack>
      {adding ? (
        <OptionForm
          onCancel={() => setAdding(false)}
          onSave={(o) => { setOptions([...item.options, o]); setAdding(false); }}
        />
      ) : item.options.length < 3 ? (
        <Button variant="soft" onClick={() => setAdding(true)}>+ Tambah opsi</Button>
      ) : null}
    </Section>
  );
}

function OptionForm({ onSave, onCancel }: { onSave: (o: ItemOption) => void; onCancel: () => void }) {
  const [label, setLabel] = useState("");
  const [url, setUrl] = useState("");
  const [price, setPrice] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  return (
    <Paper p="sm" radius="md" withBorder bg="transparent" style={{ borderStyle: "dashed" }}>
      <Stack gap="sm">
        <TextInput id="opt-label" data-autofocus aria-label="Nama / brand" placeholder="Nama / brand" value={label} onChange={(e) => setLabel(e.currentTarget.value)} />
        <TextInput id="opt-url" aria-label="Link belanja" placeholder="Link belanja (opsional)" inputMode="url" value={url} onChange={(e) => setUrl(e.currentTarget.value)} />
        <MoneyInput id="opt-price" value={price} onChange={setPrice} placeholder="Harga / pcs" />
        <TextInput id="opt-notes" aria-label="Catatan" placeholder="Catatan (mis. PO 7 hari)" value={notes} onChange={(e) => setNotes(e.currentTarget.value)} />
        <Group justify="flex-end" gap="xs">
          <Button onClick={onCancel}>Batal</Button>
          <Button variant="primary" disabled={!label.trim()} onClick={() => onSave({ id: nextId(), label: label.trim(), url: url.trim(), unitPrice: price, notes: notes.trim(), isChosen: false })}>
            Simpan opsi
          </Button>
        </Group>
      </Stack>
    </Paper>
  );
}

// ---------- Pembelian ----------

const P_STATUS: { value: PurchaseStatus; label: string }[] = [
  { value: "dibeli", label: "Dibeli" },
  { value: "diterima", label: "Diterima" },
  { value: "dibatalkan", label: "Batal" },
];

function Purchases({ s, item }: { s: SeserahanState; item: SeserahanItem }) {
  const [adding, setAdding] = useState(false);
  const remaining = Math.max(item.qty - qtyBought(item), 0);
  const blocked = needsOptionChoice(item);

  return (
    <Section title="Pembelian" aside={`${qtyBought(item)} dibeli · ${qtyReceived(item)} diterima`}>
      {item.purchases.length === 0 && !adding && (
        <Text fz="sm" c="dimmed">Belum ada yang dibeli. Beli bertahap juga bisa, catat satu-satu.</Text>
      )}
      <Stack gap="xs" component="ul" m={0} p={0} style={{ listStyle: "none" }}>
        {item.purchases.map((p) => (
          <Paper key={p.id} component="li" p="sm" radius="md" withBorder bg="white" style={{ opacity: p.status === "dibatalkan" ? 0.6 : 1 }}>
            <Stack gap="xs">
              <Group justify="space-between" align="flex-start" wrap="nowrap" gap="xs">
                <div style={{ minWidth: 0 }}>
                  <Text fz="sm" fw={500} td={p.status === "dibatalkan" ? "line-through" : undefined} style={{ fontVariantNumeric: "tabular-nums" }}>{p.qty} pcs · {rp(p.totalPrice)}</Text>
                  <Text fz="xs" c="dimmed" truncate>
                    {formatDate(p.purchasedAt)}
                    {p.optionId && ` · ${item.options.find((o) => o.id === p.optionId)?.label ?? ""}`}
                    {p.store && ` · ${p.store}`}
                    {p.buyerPic && ` · oleh ${p.buyerPic}`}
                  </Text>
                </div>
                <Button variant="danger" onClick={() => dispatch({ type: "removePurchase", itemId: item.id, purchaseId: p.id })}>Hapus</Button>
              </Group>
              <Segmented
                label="Status pembelian"
                value={p.status}
                onChange={(status) => {
                  dispatch({ type: "setPurchaseStatus", itemId: item.id, purchaseId: p.id, status });
                  if (status === "diterima") toast("Paket sampai");
                }}
                options={P_STATUS}
              />
            </Stack>
          </Paper>
        ))}
      </Stack>

      {adding ? (
        <PurchaseForm s={s} item={item} remaining={remaining} onDone={() => setAdding(false)} />
      ) : remaining > 0 ? (
        blocked ? (
          <Note>Pilih salah satu opsi produk dulu ya, baru bisa dicatat belinya.</Note>
        ) : (
          <Group gap="xs">
            <Button variant="primary" onClick={() => { dispatch({ type: "buyRemaining", itemId: item.id, received: false }); toast("Checkout!"); }}>
              {remaining < item.qty ? `Beli sisa ${remaining}` : "Udah beli"}
            </Button>
            <Button onClick={() => { dispatch({ type: "buyRemaining", itemId: item.id, received: true }); toast("Beli langsung, udah di tangan"); }}>
              Beli di toko
            </Button>
            <Button variant="soft" onClick={() => setAdding(true)}>Catat detail</Button>
          </Group>
        )
      ) : (
        <Button variant="soft" onClick={() => setAdding(true)}>+ Catat pembelian lain</Button>
      )}
      {remaining > 0 && !blocked && (
        <Text fz="xs" c="dimmed">Tombol cepat pakai harga {rp(unitPlan(item))}/pcs. Pakai &quot;Catat detail&quot; untuk harga asli, ongkir, toko, atau beli sebagian.</Text>
      )}
    </Section>
  );
}

function PurchaseForm({ s, item, remaining, onDone }: { s: SeserahanState; item: SeserahanItem; remaining: number; onDone: () => void }) {
  const chosen = item.options.find((o) => o.isChosen);
  const [qty, setQty] = useState(Math.max(remaining, 1));
  const [optionId, setOptionId] = useState<string>(chosen?.id ?? item.options[0]?.id ?? "");
  const unit = item.options.find((o) => o.id === optionId)?.unitPrice ?? item.estUnitPrice ?? 0;
  const [price, setPrice] = useState<number | null>(null);
  const [store, setStore] = useState("");
  const [pic, setPic] = useState("");
  const [date, setDate] = useState(todayISO());
  const [received, setReceived] = useState(false);
  const total = price ?? unit * qty;

  return (
    <Paper p="sm" radius="md" withBorder bg="transparent" style={{ borderStyle: "dashed" }}>
      <Stack gap="sm">
        <SimpleGrid cols={2}>
          <Stepper label="Qty" value={qty} onChange={setQty} />
          <MoneyInput id="p-price" label="Total bayar" hint="termasuk ongkir" value={price} onChange={setPrice} placeholder={(unit * qty).toLocaleString("id-ID")} />
        </SimpleGrid>
        {item.options.length > 0 && (
          <SelectField id="p-opt" label="Produk yang dibeli" value={optionId} onChange={setOptionId} data={item.options.map((o) => ({ value: o.id, label: o.label }))} />
        )}
        <SimpleGrid cols={2}>
          <TextInput id="p-date" label="Tanggal" type="date" value={date} onChange={(e) => setDate(e.currentTarget.value)} />
          <SelectField id="p-pic" label="Dibeli oleh" value={pic} onChange={setPic} data={[{ value: "", label: "—" }, ...s.pics.map((p) => ({ value: p, label: p }))]} />
        </SimpleGrid>
        <TextInput id="p-store" label="Toko / link" placeholder="mis. Toko X, Shopee" value={store} onChange={(e) => setStore(e.currentTarget.value)} />
        <Toggle checked={received} onChange={setReceived} label="Barang sudah di tangan" />
        <Group justify="flex-end" gap="xs">
          <Button onClick={onDone}>Batal</Button>
          <Button
            variant="primary"
            onClick={() => {
              dispatch({
                type: "addPurchase",
                itemId: item.id,
                purchase: { qty, totalPrice: total, purchasedAt: date, optionId: optionId || null, store: store.trim(), buyerPic: pic || null, status: received ? "diterima" : "dibeli" },
              });
              toast(qty < remaining ? `Sebagian kebeli, sisa ${remaining - qty} lagi` : "Tercatat!");
              onDone();
            }}
          >
            Simpan · {rp(total)}
          </Button>
        </Group>
      </Stack>
    </Paper>
  );
}
