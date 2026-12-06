"use client";

import {
  Accordion,
  ActionIcon,
  Badge,
  Box,
  Button,
  Card,
  Checkbox,
  Collapse,
  Group,
  Modal,
  NumberInput,
  Paper,
  Progress,
  ScrollArea,
  Select,
  SimpleGrid,
  Stack,
  Table,
  Text,
  TextInput,
  Textarea,
  ThemeIcon,
  Title,
  UnstyledButton,
} from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import {
  IconChevronDown,
  IconCoin,
  IconPencil,
  IconPlus,
  IconSettings,
  IconTrash,
} from "@tabler/icons-react";
import { useMemo, useState } from "react";
import {
  mockBudgetItems,
  mockBudgetSetup,
  DEFAULT_CATEGORIES,
  createEvenAllocations,
  getUpcomingPayments,
  getPaymentUrgency,
  getPaymentBadge,
  getCategorySummary,
  isCategoryFullyPaid,
  type BudgetItem,
  type BudgetSetup,
  type CategoryAllocation,
  type Reallocation,
  type PaymentStatus,
  type PaymentMethod,
} from "@/lib/mock-data";
import { formatRupiah, formatDate } from "@/lib/format";
import "./budget.css";

const STATUS_COLOR: Record<PaymentStatus, string> = {
  "Belum Dibayar": "rosy",
  DP: "midnight",
  Lunas: "moss",
};

const NUM = { fontVariantNumeric: "tabular-nums" } as const;

// Id unik dibuat di luar render supaya komponen tetap murni.
let idSeq = 0;
const newId = () => `${Date.now().toString(36)}-${++idSeq}`;
const todayISO = () => new Date().toISOString().slice(0, 10);

function Money({ label, value, onChange, hint }: { label: string; value: number; onChange: (v: number) => void; hint?: string }) {
  return (
    <NumberInput
      label={label}
      description={hint}
      inputWrapperOrder={["label", "input", "description"]}
      value={value}
      onChange={(v) => onChange(typeof v === "number" ? v : 0)}
      min={0}
      allowNegative={false}
      allowDecimal={false}
      thousandSeparator="."
      decimalSeparator=","
      prefix="Rp "
      hideControls
      styles={{ input: NUM }}
    />
  );
}

function BudgetModal({ opened, onClose, title, size = "lg", children }: { opened: boolean; onClose: () => void; title: React.ReactNode; size?: string; children: React.ReactNode }) {
  const mobile = useMediaQuery("(max-width: 47.99em)");
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      size={size}
      fullScreen={!!mobile}
      centered
      zIndex={300}
      title={<Text fw={500} fz="xl" ff="heading" c="forest.8">{title}</Text>}
      transitionProps={{ transition: "fade", duration: 160 }}
    >
      {children}
    </Modal>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <Card p="md">
      <Text className="eyebrow" mb={4}>{label}</Text>
      <Text fz={{ base: "md", lg: "lg" }} ff="heading" fw={500} c={color ?? "forest.8"} style={NUM}>{value}</Text>
    </Card>
  );
}

// ─── Setup ───
function BudgetSetupModal({
  setup,
  customCategories,
  onSave,
  onClose,
}: {
  setup: BudgetSetup;
  customCategories: string[];
  onSave: (setup: BudgetSetup) => void;
  onClose: () => void;
}) {
  const allCategories = [...DEFAULT_CATEGORIES, ...customCategories];
  const [targetBudget, setTargetBudget] = useState(setup.targetBudget);
  const [allocations, setAllocations] = useState<CategoryAllocation[]>(
    setup.isSetupDone ? setup.allocations : createEvenAllocations(targetBudget, allCategories),
  );

  function handleTargetChange(val: number) {
    setTargetBudget(val);
    setAllocations((prev) =>
      prev.map((a) => ({ ...a, alokasiAwal: Math.round((a.proporsi / 100) * val), alokasiSaatIni: Math.round((a.proporsi / 100) * val) })),
    );
  }

  function handleProporsiChange(kategori: string, proporsi: number) {
    setAllocations((prev) =>
      prev.map((a) =>
        a.kategori === kategori
          ? { ...a, proporsi, alokasiAwal: Math.round((proporsi / 100) * targetBudget), alokasiSaatIni: Math.round((proporsi / 100) * targetBudget) }
          : a,
      ),
    );
  }

  const totalProporsi = allocations.reduce((s, a) => s + a.proporsi, 0);
  const totalAlokasi = allocations.reduce((s, a) => s + a.alokasiSaatIni, 0);
  const offBy = Math.abs(totalProporsi - 100);

  return (
    <BudgetModal opened onClose={onClose} title={setup.isSetupDone ? "Edit Budget & Proporsi" : "Setup Budget Pernikahan"} size="xl">
      <Stack gap="lg">
        <Money label="Target budget total" value={targetBudget} onChange={handleTargetChange} />

        <div>
          <Group justify="space-between" mb="xs">
            <Text fw={500} fz="sm">Proporsi per kategori</Text>
            <Button variant="subtle" size="compact-sm" onClick={() => setAllocations(createEvenAllocations(targetBudget, allCategories))}>Bagi rata</Button>
          </Group>
          <Paper withBorder radius="md" bg="white">
            <ScrollArea.Autosize mah={320}>
              <Table verticalSpacing="xs" stickyHeader>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Kategori</Table.Th>
                    <Table.Th w={96} ta="center">%</Table.Th>
                    <Table.Th ta="right">Alokasi</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {allocations.map((a) => (
                    <Table.Tr key={a.kategori}>
                      <Table.Td>{a.kategori}</Table.Td>
                      <Table.Td>
                        <NumberInput
                          size="xs"
                          aria-label={`Proporsi ${a.kategori}`}
                          value={a.proporsi}
                          min={0}
                          max={100}
                          step={0.5}
                          decimalScale={1}
                          hideControls
                          onChange={(v) => handleProporsiChange(a.kategori, typeof v === "number" ? v : 0)}
                          styles={{ input: { textAlign: "center" } }}
                        />
                      </Table.Td>
                      <Table.Td ta="right" c="dimmed" style={{ ...NUM, whiteSpace: "nowrap" }}>{formatRupiah(a.alokasiSaatIni)}</Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </ScrollArea.Autosize>
          </Paper>
          <Group justify="space-between" mt="xs" fz="sm">
            <Text fz="sm" fw={500} c={offBy > 0.5 ? "red.7" : "moss.8"}>Total: {totalProporsi.toFixed(1)}%</Text>
            <Text fz="sm" c={totalAlokasi > targetBudget ? "red.7" : "dimmed"} style={NUM}>{formatRupiah(totalAlokasi)} / {formatRupiah(targetBudget)}</Text>
          </Group>
          {offBy > 0.5 && <Text fz="xs" c="red.7" mt={4}>Total proporsi harus mendekati 100%. Sisa: {(100 - totalProporsi).toFixed(1)}%</Text>}
        </div>

        <Button
          fullWidth
          size="md"
          disabled={offBy > 1}
          onClick={() => onSave({ targetBudget, isSetupDone: true, allocations, reallocations: setup.reallocations })}
        >
          {setup.isSetupDone ? "Simpan Perubahan" : "Mulai Kelola Budget"}
        </Button>
      </Stack>
    </BudgetModal>
  );
}

// ─── Realokasi ───
function ReallocationModal({
  allocations,
  items,
  onSave,
  onClose,
  fromKategori,
}: {
  allocations: CategoryAllocation[];
  items: BudgetItem[];
  onSave: (r: Reallocation) => void;
  onClose: () => void;
  fromKategori?: string;
}) {
  const [dari, setDari] = useState(fromKategori || "");
  const [ke, setKe] = useState("");
  const [nominal, setNominal] = useState(0);
  const [catatan, setCatatan] = useState("");

  const eligible = allocations.filter((a) => isCategoryFullyPaid(items, a.kategori) && getCategorySummary(items, a).sisaKantong > 0);
  const selectedFrom = allocations.find((a) => a.kategori === dari);
  const maxNominal = selectedFrom ? getCategorySummary(items, selectedFrom).sisaKantong : 0;

  return (
    <BudgetModal opened onClose={onClose} title="Pindahkan Budget" size="md">
      <Stack gap="md">
        <Select
          label="Dari kategori (harus sudah lunas semua)"
          placeholder="Pilih kategori asal..."
          value={dari || null}
          onChange={(v) => { setDari(v ?? ""); setNominal(0); }}
          data={eligible.map((a) => ({ value: a.kategori, label: `${a.kategori} (sisa ${formatRupiah(getCategorySummary(items, a).sisaKantong)})` }))}
          comboboxProps={{ zIndex: 400 }}
          error={eligible.length === 0 ? "Belum ada kategori yang semua item-nya lunas dan punya sisa." : undefined}
        />
        <Select
          label="Ke kategori"
          placeholder="Pilih kategori tujuan..."
          value={ke || null}
          onChange={(v) => setKe(v ?? "")}
          data={allocations.filter((a) => a.kategori !== dari).map((a) => a.kategori)}
          comboboxProps={{ zIndex: 400 }}
        />
        <NumberInput
          label="Nominal"
          description={maxNominal > 0 ? `Maksimal ${formatRupiah(maxNominal)}` : undefined}
          inputWrapperOrder={["label", "input", "description"]}
          value={nominal}
          min={0}
          max={maxNominal}
          clampBehavior="strict"
          allowDecimal={false}
          thousandSeparator="."
          decimalSeparator=","
          prefix="Rp "
          hideControls
          onChange={(v) => setNominal(typeof v === "number" ? v : 0)}
          styles={{ input: NUM }}
        />
        <TextInput label="Catatan (opsional)" placeholder="Alasan pindah..." value={catatan} onChange={(e) => setCatatan(e.currentTarget.value)} />
        <Button
          fullWidth
          size="md"
          disabled={!dari || !ke || nominal <= 0}
          onClick={() => onSave({ id: newId(), dariKategori: dari, keKategori: ke, nominal, tanggal: todayISO(), catatan })}
        >
          Pindahkan {nominal > 0 ? formatRupiah(nominal) : ""}
        </Button>
      </Stack>
    </BudgetModal>
  );
}

// ─── Kantong per kategori ───
function CategoryCard({ allocation, items, onReallocate }: { allocation: CategoryAllocation; items: BudgetItem[]; onReallocate: (k: string) => void }) {
  const [open, setOpen] = useState(false);
  const summary = getCategorySummary(items, allocation);
  const allLunas = isCategoryFullyPaid(items, allocation.kategori);
  const usage = allocation.alokasiSaatIni > 0 ? Math.min(Math.round((summary.totalActual / allocation.alokasiSaatIni) * 100), 100) : 0;
  const over = summary.totalActual > allocation.alokasiSaatIni;

  return (
    <Card p={0}>
      <UnstyledButton onClick={() => setOpen(!open)} w="100%" px="md" pt="sm" pb={8} aria-expanded={open}>
        <Group justify="space-between" wrap="nowrap" gap="xs">
          <div style={{ minWidth: 0 }}>
            <Group gap={8} wrap="nowrap">
              <Text fw={500} truncate>{allocation.kategori}</Text>
              {allLunas && summary.itemCount > 0 && <Badge size="xs" color="moss" variant="light">Lunas</Badge>}
              <Text fz="xs" c="dimmed" style={{ flex: "none" }}>{summary.itemCount} item</Text>
            </Group>
            <Group gap="md" fz="xs" c="dimmed" mt={2}>
              <span>Budget: <Text span c="forest.8" style={NUM}>{formatRupiah(allocation.alokasiSaatIni)}</Text></span>
              <span>Realisasi: <Text span c="forest.8" style={NUM}>{formatRupiah(summary.totalActual)}</Text></span>
            </Group>
          </div>
          <IconChevronDown size={18} className="bg-chev" data-open={open || undefined} />
        </Group>
      </UnstyledButton>
      <Box px="md" pb="sm">
        <Progress value={usage} size="xs" radius="xl" color={over ? "red" : "moss"} aria-label={`Terpakai ${usage}%`} />
      </Box>
      <Collapse expanded={open}>
        <Stack gap="sm" px="md" py="sm" style={{ borderTop: "1px solid var(--mantine-color-beige-3)" }}>
          <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="sm">
            {[
              ["Alokasi", formatRupiah(allocation.alokasiSaatIni), undefined],
              ["Total Plan", formatRupiah(summary.totalPlan), undefined],
              ["Total Actual", formatRupiah(summary.totalActual), undefined],
              ["Sisa Kantong", formatRupiah(summary.sisaKantong), summary.sisaKantong < 0 ? "red.7" : "moss.8"],
            ].map(([l, v, c]) => (
              <div key={l}>
                <Text fz="xs" c="dimmed">{l}</Text>
                <Text fz="sm" fw={500} c={c ?? "forest.8"} style={NUM}>{v}</Text>
              </div>
            ))}
          </SimpleGrid>
          {allLunas && summary.sisaKantong > 0 && (
            <Box><Button variant="default" size="xs" onClick={() => onReallocate(allocation.kategori)}>Pindahkan sisa ke kantong lain</Button></Box>
          )}
        </Stack>
      </Collapse>
    </Card>
  );
}

function CategoryOverview({
  allocations,
  items,
  reallocations,
  onReallocate,
}: {
  allocations: CategoryAllocation[];
  items: BudgetItem[];
  reallocations: Reallocation[];
  onReallocate: (k: string) => void;
}) {
  const [showAll, setShowAll] = useState(false);
  const active = allocations.filter((a) => getCategorySummary(items, a).itemCount > 0 || a.alokasiSaatIni > 0);
  const displayed = showAll ? allocations : active;

  return (
    <Accordion variant="separated" radius="lg" className="bg-acc">
      <Accordion.Item value="kantong">
        <Accordion.Control><Text ff="heading" fw={500} c="forest.8">Kantong per Kategori</Text></Accordion.Control>
        <Accordion.Panel>
          <Group justify="flex-end" mb="xs">
            <Button variant="subtle" size="compact-xs" onClick={() => setShowAll(!showAll)}>
              {showAll ? `Aktif saja (${active.length})` : `Semua (${allocations.length})`}
            </Button>
          </Group>
          <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="sm">
            {displayed.map((a) => <CategoryCard key={a.kategori} allocation={a} items={items} onReallocate={onReallocate} />)}
          </SimpleGrid>
          {reallocations.length > 0 && (
            <Paper mt="md" p="md" radius="md" bg="beige.2">
              <Text fz="xs" fw={600} mb="xs">Riwayat Realokasi</Text>
              <Stack gap={4}>
                {reallocations.map((r) => (
                  <Text key={r.id} fz="xs" c="dimmed">
                    <Text span fw={500} c="forest.8">{formatRupiah(r.nominal)}</Text> dari <b>{r.dariKategori}</b> → <b>{r.keKategori}</b> · {formatDate(r.tanggal)}
                  </Text>
                ))}
              </Stack>
            </Paper>
          )}
        </Accordion.Panel>
      </Accordion.Item>
    </Accordion>
  );
}

// ─── Pembayaran mendatang ───
function UpcomingPaymentsSection({ items }: { items: BudgetItem[] }) {
  const [showAll, setShowAll] = useState(false);
  const upcoming = useMemo(() => getUpcomingPayments(items), [items]);
  if (upcoming.length === 0) return null;
  const displayed = showAll ? upcoming : upcoming.slice(0, 5);

  return (
    <Card>
      <Group justify="space-between" mb="sm">
        <Title order={2} fz="lg">Pembayaran Mendatang</Title>
        <Text fz="xs" c="dimmed">{upcoming.length} pembayaran</Text>
      </Group>
      <Stack gap="xs">
        {displayed.map((p, i) => {
          const late = p.sisaHari < 0;
          const soon = !late && p.sisaHari <= 7;
          return (
            <Paper key={`${p.itemId}-${p.tahap}-${i}`} px="md" py="sm" radius="md" bg={late ? "red.0" : soon ? "rosy.0" : "beige.1"}>
              <Group justify="space-between" wrap="nowrap" gap="md">
                <div style={{ minWidth: 0 }}>
                  <Group gap={8} wrap="nowrap">
                    <Text fz="sm" fw={500} truncate>{p.itemName}</Text>
                    <Badge size="xs" variant="white" color="forest" style={{ flex: "none" }}>{p.tahap}</Badge>
                  </Group>
                  <Text fz="xs" c="dimmed" truncate>{p.vendor} · {p.kategori}</Text>
                </div>
                <div style={{ textAlign: "right", flex: "none" }}>
                  <Text fz="sm" fw={600} c="forest.8" style={NUM}>{formatRupiah(p.nominal)}</Text>
                  <Text fz="xs" fw={late || soon ? 600 : 400} c={late ? "red.7" : soon ? "rosy.9" : "dimmed"}>
                    {late ? `Terlambat ${Math.abs(p.sisaHari)} hari` : p.sisaHari === 0 ? "Hari ini!" : `H-${p.sisaHari} · ${formatDate(p.jatuhTempo)}`}
                  </Text>
                </div>
              </Group>
            </Paper>
          );
        })}
      </Stack>
      {upcoming.length > 5 && (
        <Button variant="subtle" size="compact-sm" mt="sm" px={0} onClick={() => setShowAll(!showAll)}>
          {showAll ? "Tutup" : `Lihat semua (${upcoming.length})`}
        </Button>
      )}
    </Card>
  );
}

// ─── Form item ───
const emptyItem = (kategori: string): BudgetItem => ({
  id: newId(),
  kategori,
  item: "",
  vendor: "",
  qty: 1,
  hargaSatuan: 0,
  budgetPlan: 0,
  actualCost: 0,
  selisih: 0,
  dp: { nominal: 0, jatuhTempo: "", sudahBayar: false },
  pelunasan: { nominal: 0, jatuhTempo: "", sudahBayar: false },
  totalTerbayar: 0,
  sisaPembayaran: 0,
  statusBayar: "Belum Dibayar",
  metodeBayar: "Transfer",
  catatan: "",
});

function StageBox({
  title,
  stage,
  form,
  update,
}: {
  title: string;
  stage: "dp" | "pelunasan";
  form: BudgetItem;
  update: (field: string, value: string | number | boolean) => void;
}) {
  return (
    <Paper withBorder radius="md" p="md" bg="white">
      <Group justify="space-between" mb="sm">
        <Text fw={500} fz="sm">{title}</Text>
        <Checkbox size="xs" color="forest" label="Sudah dibayar" checked={form[stage].sudahBayar} onChange={(e) => update(`${stage}.sudahBayar`, e.currentTarget.checked)} />
      </Group>
      <SimpleGrid cols={{ base: 1, xs: 2 }} spacing="sm">
        <Money label="Nominal" value={form[stage].nominal} onChange={(v) => update(`${stage}.nominal`, v)} />
        <TextInput type="date" label="Jatuh tempo" value={form[stage].jatuhTempo} onChange={(e) => update(`${stage}.jatuhTempo`, e.currentTarget.value)} />
      </SimpleGrid>
    </Paper>
  );
}

function BudgetFormModal({
  item,
  categories,
  onClose,
  onSave,
  onAddCategory,
}: {
  item: BudgetItem | null;
  categories: string[];
  onClose: () => void;
  onSave: (item: BudgetItem) => void;
  onAddCategory: (name: string) => void;
}) {
  const isEdit = !!item;
  const [addedCount, setAddedCount] = useState(0);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [form, setForm] = useState<BudgetItem>(() => item ?? emptyItem(categories[0]));

  function updateField(field: string, value: string | number | boolean) {
    setForm((prev) => {
      const next = { ...prev };
      if (field.startsWith("dp.") || field.startsWith("pelunasan.")) {
        const [stage, subField] = field.split(".") as ["dp" | "pelunasan", string];
        next[stage] = { ...next[stage], [subField]: value };
      } else {
        (next as Record<string, unknown>)[field] = value;
      }
      next.budgetPlan = Number(next.qty) * Number(next.hargaSatuan);
      next.selisih = next.budgetPlan - Number(next.actualCost);
      let terbayar = 0;
      if (next.dp.sudahBayar) terbayar += next.dp.nominal;
      if (next.pelunasan.sudahBayar) terbayar += next.pelunasan.nominal;
      next.totalTerbayar = terbayar;
      next.sisaPembayaran = Number(next.actualCost) - terbayar;
      if (next.dp.sudahBayar && next.pelunasan.sudahBayar) next.statusBayar = "Lunas";
      else if (next.dp.sudahBayar) next.statusBayar = "DP";
      else next.statusBayar = "Belum Dibayar";
      return next;
    });
  }

  function handleAddCategory() {
    const name = newCategoryName.trim();
    if (!name) return;
    onAddCategory(name);
    updateField("kategori", name);
    setNewCategoryName("");
    setShowNewCategory(false);
  }

  const NEW = "__new__";

  return (
    <BudgetModal
      opened
      onClose={onClose}
      size="lg"
      title={
        <>
          {isEdit ? "Edit Item" : "Tambah Item Budget"}
          {addedCount > 0 && !isEdit && <Text fz="xs" c="moss.8" fw={400} ff="body">{addedCount} item ditambahkan</Text>}
        </>
      }
    >
      <Stack gap="md">
        <div>
          <Select
            label="Kategori"
            value={showNewCategory ? NEW : form.kategori}
            allowDeselect={false}
            comboboxProps={{ zIndex: 400 }}
            data={[...categories.map((c) => ({ value: c, label: c })), { value: NEW, label: "+ Tambah kategori baru" }]}
            onChange={(v) => {
              if (!v) return;
              if (v === NEW) setShowNewCategory(true);
              else { updateField("kategori", v); setShowNewCategory(false); }
            }}
          />
          {showNewCategory && (
            <Group gap="xs" mt="xs" wrap="nowrap">
              <TextInput style={{ flex: 1 }} placeholder="Nama kategori baru" value={newCategoryName} onChange={(e) => setNewCategoryName(e.currentTarget.value)} data-autofocus />
              <Button onClick={handleAddCategory}>Tambah</Button>
            </Group>
          )}
        </div>

        <TextInput label="Item" placeholder="Nama item" value={form.item} onChange={(e) => updateField("item", e.currentTarget.value)} />
        <TextInput label="Vendor" placeholder="Nama vendor" value={form.vendor} onChange={(e) => updateField("vendor", e.currentTarget.value)} />

        <SimpleGrid cols={2} spacing="sm">
          <NumberInput label="Qty" min={0} allowDecimal={false} hideControls value={form.qty} onChange={(v) => updateField("qty", typeof v === "number" ? v : 0)} />
          <Money label="Harga satuan" value={form.hargaSatuan} onChange={(v) => updateField("hargaSatuan", v)} />
        </SimpleGrid>

        <Paper p="sm" radius="md" bg="beige.2">
          <Text fz="xs" c="dimmed">Budget Plan (otomatis)</Text>
          <Text fw={600} c="forest.8" style={NUM}>{formatRupiah(form.qty * form.hargaSatuan)}</Text>
        </Paper>

        <Money label="Actual cost" value={form.actualCost} onChange={(v) => updateField("actualCost", v)} />

        <StageBox title="Tahap 1: DP" stage="dp" form={form} update={updateField} />
        <StageBox title="Tahap 2: Pelunasan" stage="pelunasan" form={form} update={updateField} />

        <Paper p="sm" radius="md" bg="moss.0">
          <SimpleGrid cols={2}>
            <div>
              <Text fz="xs" c="dimmed">Total terbayar</Text>
              <Text fw={600} c="forest.8" style={NUM}>{formatRupiah(form.totalTerbayar)}</Text>
            </div>
            <div>
              <Text fz="xs" c="dimmed">Status</Text>
              <Badge color={STATUS_COLOR[form.statusBayar]} variant="light">{form.statusBayar}</Badge>
            </div>
          </SimpleGrid>
        </Paper>

        <Select
          label="Metode bayar"
          value={form.metodeBayar}
          allowDeselect={false}
          comboboxProps={{ zIndex: 400 }}
          data={["Cash", "Transfer", "Lainnya"]}
          onChange={(v) => v && updateField("metodeBayar", v as PaymentMethod)}
        />
        <Textarea label="Catatan" placeholder="Catatan tambahan..." autosize minRows={2} value={form.catatan} onChange={(e) => updateField("catatan", e.currentTarget.value)} />

        {isEdit ? (
          <Button fullWidth size="md" onClick={() => { onSave(form); onClose(); }}>Simpan Perubahan</Button>
        ) : (
          <Group grow>
            <Button
              variant="default"
              size="md"
              onClick={() => { onSave({ ...form }); setAddedCount((c) => c + 1); setForm(emptyItem(form.kategori)); }}
            >
              Simpan & tambah
            </Button>
            <Button size="md" onClick={() => { onSave(form); onClose(); }}>Selesai</Button>
          </Group>
        )}
      </Stack>
    </BudgetModal>
  );
}

// ─── Baris item ───
function PayCell({ nominal, due, paid, onToggle }: { nominal: number; due: string; paid: boolean; onToggle: () => void }) {
  return (
    <Stack gap={2} align="center">
      <Text fz="xs" style={NUM}>{formatRupiah(nominal)}</Text>
      <Text fz="xs" c="dimmed">{formatDate(due)}</Text>
      <Badge component="button" type="button" onClick={onToggle} size="sm" variant="light" color={paid ? "moss" : "rosy"} style={{ cursor: "pointer" }}>
        {paid ? "Dibayar" : "Belum"}
      </Badge>
    </Stack>
  );
}

function UrgencyBadge({ item }: { item: BudgetItem }) {
  const badge = getPaymentBadge(item);
  if (!badge) return null;
  return <Badge size="xs" variant="light" color={getPaymentUrgency(item) === "overdue" ? "red" : "rosy"}>{badge}</Badge>;
}

function urgencyBorder(item: BudgetItem) {
  const u = getPaymentUrgency(item);
  return u === "overdue" ? "var(--mantine-color-red-6)" : u === "warning" ? "var(--mantine-color-rosy-4)" : undefined;
}

// ─── Halaman ───
export default function BudgetPage() {
  const [budgetSetup, setBudgetSetup] = useState<BudgetSetup>(mockBudgetSetup);
  const [items, setItems] = useState<BudgetItem[]>(mockBudgetItems);
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [filterStatus, setFilterStatus] = useState("Semua");
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<BudgetItem | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showSetup, setShowSetup] = useState(!mockBudgetSetup.isSetupDone);
  const [showReallocation, setShowReallocation] = useState(false);
  const [reallocateFrom, setReallocateFrom] = useState<string | undefined>();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const allCategories = [...DEFAULT_CATEGORIES, ...customCategories];
  const filtered = items.filter((i) => filterStatus === "Semua" || i.statusBayar === filterStatus);

  const totalPlan = items.reduce((s, i) => s + i.budgetPlan, 0);
  const totalActual = items.reduce((s, i) => s + i.actualCost, 0);
  const totalTerbayar = items.reduce((s, i) => s + i.totalTerbayar, 0);
  const sisaTagihan = totalActual - totalTerbayar;
  const sisaTarget = budgetSetup.targetBudget - totalPlan;
  const usedCategories = [...new Set(items.map((i) => i.kategori))].sort();
  const pctUsed = budgetSetup.targetBudget > 0 ? Math.round((totalPlan / budgetSetup.targetBudget) * 100) : 0;
  const mood =
    pctUsed > 100 ? { text: `Over budget ${formatRupiah(totalPlan - budgetSetup.targetBudget)}`, color: "red.7" }
    : pctUsed > 85 ? { text: `Hampir mentok, sisa ${formatRupiah(sisaTarget)}`, color: "rosy.9" }
    : { text: `Aman, sisa ${formatRupiah(sisaTarget)}`, color: "moss.8" };

  function handleSave(item: BudgetItem) {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.id === item.id);
      if (idx >= 0) { const next = [...prev]; next[idx] = item; return next; }
      return [...prev, item];
    });
  }

  function handleTogglePayment(id: string, stage: "dp" | "pelunasan") {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const next = { ...item, [stage]: { ...item[stage], sudahBayar: !item[stage].sudahBayar } };
        let terbayar = 0;
        if (next.dp.sudahBayar) terbayar += next.dp.nominal;
        if (next.pelunasan.sudahBayar) terbayar += next.pelunasan.nominal;
        next.totalTerbayar = terbayar;
        next.sisaPembayaran = next.actualCost - terbayar;
        if (next.dp.sudahBayar && next.pelunasan.sudahBayar) next.statusBayar = "Lunas";
        else if (next.dp.sudahBayar) next.statusBayar = "DP";
        else next.statusBayar = "Belum Dibayar";
        return next;
      }),
    );
  }

  function handleReallocation(r: Reallocation) {
    setBudgetSetup((prev) => ({
      ...prev,
      allocations: prev.allocations.map((a) => {
        if (a.kategori === r.dariKategori) return { ...a, alokasiSaatIni: a.alokasiSaatIni - r.nominal };
        if (a.kategori === r.keKategori) return { ...a, alokasiSaatIni: a.alokasiSaatIni + r.nominal };
        return a;
      }),
      reallocations: [...prev.reallocations, r],
    }));
    setShowReallocation(false);
  }

  const openAdd = () => { setEditItem(null); setShowForm(true); };
  const openEdit = (item: BudgetItem) => { setEditItem(item); setShowForm(true); };
  const toDelete = items.find((i) => i.id === deleteId);

  if (!budgetSetup.isSetupDone) {
    return (
      <Box p={{ base: "md", sm: "xl" }} maw={720} mx="auto">
        <Stack align="center" gap="sm" py={64} ta="center">
          <ThemeIcon size={64} radius="xl" variant="light" color="rosy"><IconCoin size={32} stroke={1.4} /></ThemeIcon>
          <Title order={1} fz={{ base: 28, sm: 36 }} fw={300}>Setup Budget Pernikahan</Title>
          <Text c="dimmed" maw={420}>Tentukan target budget dan proporsi per kategori sebelum mulai menambahkan item.</Text>
          <Button size="md" mt="sm" onClick={() => setShowSetup(true)}>Atur Budget Sekarang</Button>
        </Stack>
        {showSetup && (
          <BudgetSetupModal setup={budgetSetup} customCategories={customCategories} onClose={() => setShowSetup(false)} onSave={(s) => { setBudgetSetup(s); setShowSetup(false); }} />
        )}
      </Box>
    );
  }

  return (
    <Box p={{ base: "md", sm: "xl" }} maw={1240} mx="auto">
      <Stack gap="lg">
        <Group justify="space-between" align="flex-end" wrap="nowrap">
          <div>
            <Text className="eyebrow">Keuangan</Text>
            <Title order={1} fz={{ base: 30, sm: 40 }} fw={300} lts="-0.01em">Budget Planner</Title>
            <Text c="dimmed" mt={4}>Kelola anggaran pernikahan kamu</Text>
          </div>
          <Group gap="xs" wrap="nowrap">
            <Button variant="default" leftSection={<IconSettings size={16} />} onClick={() => setShowSetup(true)} aria-label="Edit budget">
              <Text span visibleFrom="sm" fz="sm">Edit Budget</Text>
            </Button>
            <Button leftSection={<IconPlus size={16} />} onClick={openAdd} aria-label="Tambah item">
              <Text span visibleFrom="sm" fz="sm">Tambah Item</Text>
            </Button>
          </Group>
        </Group>

        <SimpleGrid cols={{ base: 2, lg: 6 }} spacing="sm">
          <Stat label="Target Budget" value={formatRupiah(budgetSetup.targetBudget)} />
          <Stat label="Total Plan" value={formatRupiah(totalPlan)} />
          <Stat label="Total Actual" value={formatRupiah(totalActual)} />
          <Stat label="Total Terbayar" value={formatRupiah(totalTerbayar)} color="moss.8" />
          <Stat label="Sisa Tagihan" value={formatRupiah(sisaTagihan)} color={sisaTagihan > 0 ? "rosy.9" : "moss.8"} />
          <Stat label="Sisa Target" value={formatRupiah(sisaTarget)} color={sisaTarget >= 0 ? "moss.8" : "red.7"} />
        </SimpleGrid>

        <Card>
          <Group justify="space-between" fz="xs" c="dimmed" mb="xs">
            <span>Terpakai: {formatRupiah(totalPlan)}</span>
            <span>Target: {formatRupiah(budgetSetup.targetBudget)}</span>
          </Group>
          <Progress value={Math.min(pctUsed, 100)} size="lg" radius="xl" color={totalPlan > budgetSetup.targetBudget ? "red" : "rosy"} aria-label="Budget terpakai" />
          <Group justify="space-between" mt={6}>
            <Text fz="xs" c="dimmed">{pctUsed}% dari target budget</Text>
            <Text fz="xs" fw={600} c={mood.color}>{mood.text}</Text>
          </Group>
        </Card>

        <UpcomingPaymentsSection items={items} />

        <CategoryOverview
          allocations={budgetSetup.allocations}
          items={items}
          reallocations={budgetSetup.reallocations}
          onReallocate={(k) => { setReallocateFrom(k); setShowReallocation(true); }}
        />

        <Group justify="space-between">
          <Select
            aria-label="Filter status bayar"
            w={190}
            value={filterStatus}
            allowDeselect={false}
            onChange={(v) => v && setFilterStatus(v)}
            data={["Semua", "Belum Dibayar", "DP", "Lunas"]}
          />
          <Text fz="sm" c="dimmed">{filtered.length} item</Text>
        </Group>

        <Stack gap="xl">
          {usedCategories.map((cat) => {
            const catItems = filtered.filter((i) => i.kategori === cat);
            if (catItems.length === 0) return null;
            return (
              <section key={cat}>
                <Group gap="xs" mb="xs" align="baseline">
                  <Title order={3} fz="md">{cat}</Title>
                  <Text fz="xs" c="dimmed">({catItems.length} item)</Text>
                </Group>

                {/* Desktop */}
                <Card p={0} visibleFrom="lg">
                  <Table verticalSpacing="sm" highlightOnHover>
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>Item</Table.Th>
                        <Table.Th>Vendor</Table.Th>
                        <Table.Th ta="right">Budget Plan</Table.Th>
                        <Table.Th ta="right">Actual</Table.Th>
                        <Table.Th ta="center">DP</Table.Th>
                        <Table.Th ta="center">Pelunasan</Table.Th>
                        <Table.Th ta="center">Status</Table.Th>
                        <Table.Th ta="center">Aksi</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {catItems.map((item) => (
                        <Table.Tr key={item.id} style={{ boxShadow: urgencyBorder(item) ? `inset 3px 0 0 ${urgencyBorder(item)}` : undefined }}>
                          <Table.Td>
                            <Group gap="xs" wrap="nowrap"><Text fz="sm" fw={500}>{item.item}</Text><UrgencyBadge item={item} /></Group>
                          </Table.Td>
                          <Table.Td c="dimmed">{item.vendor}</Table.Td>
                          <Table.Td ta="right" style={NUM}>{formatRupiah(item.budgetPlan)}</Table.Td>
                          <Table.Td ta="right" style={NUM}>{formatRupiah(item.actualCost)}</Table.Td>
                          <Table.Td><PayCell nominal={item.dp.nominal} due={item.dp.jatuhTempo} paid={item.dp.sudahBayar} onToggle={() => handleTogglePayment(item.id, "dp")} /></Table.Td>
                          <Table.Td><PayCell nominal={item.pelunasan.nominal} due={item.pelunasan.jatuhTempo} paid={item.pelunasan.sudahBayar} onToggle={() => handleTogglePayment(item.id, "pelunasan")} /></Table.Td>
                          <Table.Td ta="center"><Badge variant="light" color={STATUS_COLOR[item.statusBayar]}>{item.statusBayar}</Badge></Table.Td>
                          <Table.Td>
                            <Group gap={4} justify="center" wrap="nowrap">
                              <ActionIcon variant="subtle" color="forest" aria-label={`Edit ${item.item}`} onClick={() => openEdit(item)}><IconPencil size={16} /></ActionIcon>
                              <ActionIcon variant="subtle" color="red" aria-label={`Hapus ${item.item}`} onClick={() => setDeleteId(item.id)}><IconTrash size={16} /></ActionIcon>
                            </Group>
                          </Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </Card>

                {/* Mobile */}
                <Stack gap="xs" hiddenFrom="lg">
                  {catItems.map((item) => {
                    const open = expandedId === item.id;
                    const b = urgencyBorder(item);
                    return (
                      <Card key={item.id} p={0} style={b ? { borderLeft: `4px solid ${b}` } : undefined}>
                        <UnstyledButton w="100%" px="md" py="sm" aria-expanded={open} onClick={() => setExpandedId(open ? null : item.id)}>
                          <Group justify="space-between" wrap="nowrap" gap="sm">
                            <div style={{ minWidth: 0 }}>
                              <Group gap={8} wrap="nowrap"><Text fw={500} truncate>{item.item}</Text><UrgencyBadge item={item} /></Group>
                              <Text fz="xs" c="dimmed">{item.vendor}</Text>
                            </div>
                            <Stack gap={2} align="flex-end" style={{ flex: "none" }}>
                              <Text fz="sm" fw={600} c="forest.8" style={NUM}>{formatRupiah(item.budgetPlan)}</Text>
                              <Badge size="xs" variant="light" color={STATUS_COLOR[item.statusBayar]}>{item.statusBayar}</Badge>
                            </Stack>
                          </Group>
                        </UnstyledButton>
                        <Collapse expanded={open}>
                          <Stack gap="sm" px="md" py="sm" style={{ borderTop: "1px solid var(--mantine-color-beige-3)" }}>
                            <SimpleGrid cols={2} spacing="xs">
                              <div><Text fz="xs" c="dimmed">Actual cost</Text><Text fz="sm" fw={500} style={NUM}>{formatRupiah(item.actualCost)}</Text></div>
                              <div><Text fz="xs" c="dimmed">Selisih</Text><Text fz="sm" fw={500} c={item.selisih < 0 ? "red.7" : "moss.8"} style={NUM}>{formatRupiah(item.selisih)}</Text></div>
                            </SimpleGrid>
                            <Paper p="sm" radius="md" bg="beige.1">
                              <Text fz="xs" fw={600} mb="xs">Tahapan Pembayaran</Text>
                              {(["dp", "pelunasan"] as const).map((st, idx) => (
                                <Group key={st} justify="space-between" py={6} style={idx ? { borderTop: "1px solid var(--mantine-color-beige-3)" } : undefined}>
                                  <div>
                                    <Text fz="xs" c="dimmed">{st === "dp" ? "DP" : "Pelunasan"}</Text>
                                    <Text fz="sm" fw={500} style={NUM}>{formatRupiah(item[st].nominal)}</Text>
                                    <Text fz="xs" c="dimmed">{formatDate(item[st].jatuhTempo)}</Text>
                                  </div>
                                  <Button size="compact-sm" variant={item[st].sudahBayar ? "light" : "default"} color={item[st].sudahBayar ? "moss" : undefined} onClick={() => handleTogglePayment(item.id, st)}>
                                    {item[st].sudahBayar ? "Dibayar" : "Tandai bayar"}
                                  </Button>
                                </Group>
                              ))}
                            </Paper>
                            <SimpleGrid cols={2} spacing="xs">
                              <div><Text fz="xs" c="dimmed">Total terbayar</Text><Text fz="sm" fw={500} c="moss.8" style={NUM}>{formatRupiah(item.totalTerbayar)}</Text></div>
                              <div><Text fz="xs" c="dimmed">Sisa bayar</Text><Text fz="sm" fw={500} c={item.sisaPembayaran > 0 ? "rosy.9" : "dimmed"} style={NUM}>{formatRupiah(item.sisaPembayaran)}</Text></div>
                              <div><Text fz="xs" c="dimmed">Metode</Text><Text fz="sm" fw={500}>{item.metodeBayar}</Text></div>
                            </SimpleGrid>
                            {item.catatan && <Paper p="xs" radius="md" bg="beige.2"><Text fz="xs">{item.catatan}</Text></Paper>}
                            <Group grow>
                              <Button variant="default" size="xs" leftSection={<IconPencil size={14} />} onClick={() => openEdit(item)}>Edit</Button>
                              <Button variant="light" color="red" size="xs" leftSection={<IconTrash size={14} />} onClick={() => setDeleteId(item.id)}>Hapus</Button>
                            </Group>
                          </Stack>
                        </Collapse>
                      </Card>
                    );
                  })}
                </Stack>
              </section>
            );
          })}
        </Stack>

        {filtered.length === 0 && (
          <Stack align="center" gap="xs" py={48}>
            <ThemeIcon size={56} radius="xl" variant="light" color="gray"><IconCoin size={28} stroke={1.4} /></ThemeIcon>
            <Text c="dimmed">Belum ada item budget.</Text>
            <Button variant="subtle" onClick={openAdd}>Tambah item pertama</Button>
          </Stack>
        )}
      </Stack>

      {showSetup && (
        <BudgetSetupModal setup={budgetSetup} customCategories={customCategories} onClose={() => setShowSetup(false)} onSave={(s) => { setBudgetSetup(s); setShowSetup(false); }} />
      )}
      {showForm && (
        <BudgetFormModal
          item={editItem}
          categories={allCategories}
          onClose={() => { setShowForm(false); setEditItem(null); }}
          onSave={handleSave}
          onAddCategory={(name) => setCustomCategories((prev) => [...prev, name])}
        />
      )}
      {showReallocation && (
        <ReallocationModal
          allocations={budgetSetup.allocations}
          items={items}
          fromKategori={reallocateFrom}
          onSave={handleReallocation}
          onClose={() => setShowReallocation(false)}
        />
      )}
      <Modal opened={!!toDelete} onClose={() => setDeleteId(null)} centered size="sm" zIndex={310} title={<Text fw={500} ff="heading" c="forest.8">Hapus item?</Text>}>
        <Text fz="sm" c="dimmed">&quot;{toDelete?.item}&quot; akan dihapus dari daftar budget.</Text>
        <Group justify="flex-end" mt="lg" gap="xs">
          <Button variant="default" onClick={() => setDeleteId(null)}>Batal</Button>
          <Button color="red" onClick={() => { setItems((p) => p.filter((i) => i.id !== deleteId)); setDeleteId(null); }}>Hapus</Button>
        </Group>
      </Modal>
    </Box>
  );
}
