"use client";

import { Avatar, Badge, Box, Card, Group, Paper, SimpleGrid, Stack, Text, Title, UnstyledButton } from "@mantine/core";
import { IconArrowRight, IconCalendarHeart, IconMapPin } from "@tabler/icons-react";
import Link from "next/link";
import { ROLE_COLOR, ROLE_LABEL, WEDDING, initials, partnerOf, useSession } from "@/lib/auth";
import { NAV_ITEMS } from "./nav";

const MODULE_INFO: Record<string, { desc: string; color: string }> = {
  "/app/checklist": { desc: "Semua kebutuhan & vendor yang perlu disiapkan", color: "moss" },
  "/app/budget": { desc: "Rencana biaya, DP, dan pelunasan", color: "forest" },
  "/app/administrasi": { desc: "Dokumen KUA & catatan sipil", color: "midnight" },
  "/app/pre-wedding": { desc: "Konsep, lokasi, dan referensi foto", color: "rosy" },
  "/app/seserahan": { desc: "Daftar barang seserahan & box", color: "rosy" },
};

const daysUntil = (iso: string) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((new Date(iso + "T00:00:00").getTime() - today.getTime()) / 86_400_000);
};

const longDate = (iso: string) =>
  new Date(iso + "T00:00:00").toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

export default function AppDashboard() {
  const me = useSession();
  if (!me) return null; // layout sudah menampilkan loader / redirect
  const partner = partnerOf(me);
  const days = daysUntil(WEDDING.date);
  const modules = NAV_ITEMS.filter((i) => MODULE_INFO[i.href]);

  return (
    <Box p={{ base: "md", sm: "xl" }} maw={1120}>
      <Stack gap={40}>
        <div>
          <Text className="eyebrow">Dashboard</Text>
          <Title order={1} fz={{ base: 30, sm: 40 }} fw={300} lts="-0.01em">Halo, {me.nickname}.</Title>
          <Text c="dimmed" mt={4}>Ini ringkasan persiapan pernikahanmu dan {partner.nickname}.</Text>
        </div>

        <SimpleGrid cols={{ base: 1, md: 3 }} spacing="lg">
          <Paper p="xl" className="db-hero">
            <Stack gap="xl" justify="space-between" h="100%">
              <Text className="eyebrow" c="rosy.7">Menuju hari H</Text>
              <div>
                <Title order={2} c="forest.8" fz={{ base: 56, sm: 72 }} fw={300} lh={1} lts="-0.03em">
                  {days > 0 ? `H-${days}` : days === 0 ? "Hari ini" : "Sudah menikah"}
                </Title>
                <Group gap="lg" mt="md" c="forest.7" wrap="wrap">
                  <Group gap={6}>
                    <IconCalendarHeart size={16} stroke={1.5} />
                    <Text fz="sm">{longDate(WEDDING.date)}</Text>
                  </Group>
                  <Group gap={6}>
                    <IconMapPin size={16} stroke={1.5} />
                    <Text fz="sm">{WEDDING.city}</Text>
                  </Group>
                </Group>
              </div>
            </Stack>
          </Paper>

          <Card>
            <Text className="eyebrow" mb="md">Kalian berdua</Text>
            <Stack gap="md">
              {[me, partner].map((p) => (
                <Group key={p.username} gap="sm" wrap="nowrap">
                  <Avatar color={ROLE_COLOR[p.role]} variant="filled" radius="xl">{initials(p.name)}</Avatar>
                  <div style={{ minWidth: 0 }}>
                    <Text fw={600} fz="sm" truncate>
                      {p.name} {p === me && <Text span c="dimmed" fz="xs" fw={400}>(kamu)</Text>}
                    </Text>
                    <Badge size="xs" variant="light" color={ROLE_COLOR[p.role]}>{ROLE_LABEL[p.role]}</Badge>
                  </div>
                </Group>
              ))}
            </Stack>
          </Card>
        </SimpleGrid>

        <div>
          <Text className="eyebrow" mb="md">Modul</Text>
          <SimpleGrid cols={{ base: 1, xs: 2, lg: 3 }} spacing="lg">
            {modules.map((m, i) => {
              const info = MODULE_INFO[m.href];
              return (
                <UnstyledButton key={m.href} component={Link} href={m.href} className="db-module">
                  <Card h="100%" p="lg">
                    <Group justify="space-between" mb="lg">
                      <m.icon size={26} stroke={1.3} color="var(--mantine-color-rosy-6)" />
                      <Text fz="xs" c="dimmed" ff="heading">{String(i + 1).padStart(2, "0")}</Text>
                    </Group>
                    <Group justify="space-between" wrap="nowrap" align="flex-end">
                      <div style={{ minWidth: 0 }}>
                        <Text fw={500} fz="lg" ff="heading" c="forest.8">{m.label}</Text>
                        <Text fz="sm" c="dimmed" mt={2}>{info.desc}</Text>
                      </div>
                      <IconArrowRight size={18} className="db-arrow" />
                    </Group>
                  </Card>
                </UnstyledButton>
              );
            })}
          </SimpleGrid>
        </div>
      </Stack>
    </Box>
  );
}
