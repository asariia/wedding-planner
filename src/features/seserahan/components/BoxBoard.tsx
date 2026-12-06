"use client";

import { Badge, Box, Card, Group, Paper, Progress, SimpleGrid, Stack, Text, ThemeIcon, Title, UnstyledButton } from "@mantine/core";
import {
  IconCheck,
  IconEyeOff,
  IconInbox,
  IconPackage,
  IconShoppingCart,
  IconTruckDelivery,
  IconUserQuestion,
  IconCar,
  IconWand,
  IconPlus,
} from "@tabler/icons-react";
import { dispatch } from "../store";
import { isVisibleTo, itemStatus } from "../logic";
import { DECOR_STATUS_LABEL } from "../constants";
import type { Member, SeserahanBox, SeserahanEvent, SeserahanItem } from "../types";
import { Button, SelectField, toast } from "./ui";

const DECOR_COLOR = { belum: "gray", proses: "beige", siap: "moss" } as const;

const STATUS_ICON = {
  siap: <IconCheck size={15} color="var(--mantine-color-moss-7)" />,
  diterima: <IconInbox size={15} color="var(--mantine-color-midnight-6)" />,
  dibeli: <IconTruckDelivery size={15} color="var(--mantine-color-beige-8)" />,
} as const;

export function BoxBoard({
  event, boxes, items, viewer, onOpenBox, onOpenItem,
}: {
  event: SeserahanEvent;
  boxes: SeserahanBox[];
  items: SeserahanItem[];
  viewer: Member;
  onOpenBox: (id: string) => void;
  onOpenItem: (id: string) => void;
}) {
  const loose = items.filter((i) => !i.boxId);

  if (!boxes.length) {
    return (
      <Card ta="center" py={48}>
        <ThemeIcon size={56} radius="xl" variant="light" color="gray" mx="auto"><IconPackage size={28} stroke={1.4} /></ThemeIcon>
        <Title order={2} fz="xl" mt="md">Rangkaian ini belum pakai box</Title>
        <Text fz="sm" c="dimmed" mt={4}>Item langsung dianggap &quot;Siap&quot; begitu diterima. Mau pakai box?</Text>
        <Box mt="lg">
          <Button variant="primary" leftSection={<IconPlus size={16} />} onClick={() => dispatch({ type: "addBox", eventId: event.id })}>Tambah box pertama</Button>
        </Box>
      </Card>
    );
  }

  return (
    <Stack gap="md">
      <Group gap="sm">
        <Button leftSection={<IconPlus size={16} />} onClick={() => dispatch({ type: "addBox", eventId: event.id })}>Box</Button>
        {loose.length > 0 && (
          <Button
            variant="soft"
            leftSection={<IconWand size={16} />}
            onClick={() => {
              dispatch({ type: "autoAssign", eventId: event.id });
              toast(`${loose.length} item dibagi ke box per kategori`);
            }}
          >
            Bagi otomatis per kategori
          </Button>
        )}
        <Text fz="xs" c="dimmed">{boxes.length} box · biasanya ganjil (5, 7, 9, 11)</Text>
      </Group>

      <SimpleGrid cols={{ base: 1, sm: 2, xl: 3 }} spacing="md" component="ul" m={0} p={0} style={{ listStyle: "none" }}>
        {boxes.map((b) => {
          const inside = items.filter((i) => i.boxId === b.id);
          const ready = inside.filter((i) => itemStatus(i, true).key === "siap").length;
          const pct = inside.length ? (ready / inside.length) * 100 : 0;
          return (
            <li key={b.id}>
              <Card h="100%" p="md" style={b.decorStatus === "siap" ? { borderColor: "var(--mantine-color-moss-6)" } : undefined}>
                <Stack gap="sm" h="100%">
                  <UnstyledButton onClick={() => onOpenBox(b.id)}>
                    <Group justify="space-between" align="flex-start" wrap="nowrap" gap="xs">
                      <div>
                        <Text fz="lg" fw={500} ff="heading" c="forest.8" lh={1.2}>{b.name}</Text>
                        <Text fz="xs" c="dimmed" mt={2}>{inside.length ? `${ready}/${inside.length} item siap` : "Kosong"}</Text>
                      </div>
                      <Badge variant="light" color={DECOR_COLOR[b.decorStatus]}>{DECOR_STATUS_LABEL[b.decorStatus]}</Badge>
                    </Group>
                  </UnstyledButton>
                  <Progress value={pct} color="forest" size="xs" radius="xl" aria-hidden />
                  {inside.length ? (
                    <Stack gap={2} component="ul" m={0} p={0} style={{ listStyle: "none" }}>
                      {inside.map((it) => {
                        const st = itemStatus(it, true).key;
                        const show = isVisibleTo(it, viewer);
                        return (
                          <li key={it.id}>
                            <UnstyledButton
                              disabled={!show}
                              onClick={() => onOpenItem(it.id)}
                              className="ss-mini"
                              w="100%"
                              py={4}
                              px={6}
                              style={{ borderRadius: 8 }}
                            >
                              <Group gap={8} wrap="nowrap">
                                {show ? (STATUS_ICON[st as keyof typeof STATUS_ICON] ?? <IconShoppingCart size={15} color="var(--mantine-color-dimmed)" />) : <IconEyeOff size={15} color="var(--mantine-color-dimmed)" />}
                                <Text fz="sm" truncate>{show ? it.name : "Item kejutan"}</Text>
                              </Group>
                            </UnstyledButton>
                          </li>
                        );
                      })}
                    </Stack>
                  ) : (
                    <Paper p="sm" ta="center" fz="xs" c="dimmed" bg="transparent" withBorder style={{ borderStyle: "dashed" }}>Belum ada isi</Paper>
                  )}
                  <UnstyledButton onClick={() => onOpenBox(b.id)} mt="auto" px="sm" py={8} bg={b.carrierPic ? "moss.0" : "rosy.0"} style={{ borderRadius: 10 }}>
                    <Group gap={8} fz="xs" c="forest.8">
                      {b.carrierPic ? <IconCar size={15} /> : <IconUserQuestion size={15} />}
                      <span>{b.carrierPic ? `Dibawa ${b.carrierPic}` : "Belum ada pembawa"}</span>
                    </Group>
                  </UnstyledButton>
                </Stack>
              </Card>
            </li>
          );
        })}
      </SimpleGrid>

      {loose.length > 0 && (
        <Paper component="section" p="md" radius="lg" bg="transparent" withBorder style={{ borderStyle: "dashed" }}>
          <Title order={3} fz="lg">Belum masuk box <Text span c="dimmed">· {loose.length}</Text></Title>
          <Stack gap="xs" mt="sm">
            {loose.map((it) => {
              const show = isVisibleTo(it, viewer);
              return (
                <Paper key={it.id} px="sm" py={6} radius="md" bg="white" withBorder>
                  <Group justify="space-between" gap="sm" wrap="nowrap">
                    <Text fz="sm" truncate>{show ? it.name : "Item kejutan"}</Text>
                    <div style={{ width: 160, flex: "none" }}>
                      <SelectField
                        ariaLabel={`Masukkan ${show ? it.name : "item"} ke box`}
                        id={`assign-${it.id}`}
                        disabled={!show}
                        value=""
                        placeholder="Taruh di…"
                        data={boxes.map((b) => ({ value: b.id, label: b.name }))}
                        onChange={(v) => {
                          if (!v) return;
                          dispatch({ type: "updateItem", id: it.id, patch: { boxId: v } });
                          toast(`Masuk ${boxes.find((b) => b.id === v)?.name}`);
                        }}
                      />
                    </div>
                  </Group>
                </Paper>
              );
            })}
          </Stack>
        </Paper>
      )}
    </Stack>
  );
}
