import { Box, Card, Group, List, Stack, Text, ThemeIcon, Title } from "@mantine/core";
import { IconBan, IconCircleCheck, IconMessageCircle } from "@tabler/icons-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GUIDES, getGuide } from "../../data";
import { BackLink, LinkButton } from "../../links";
import AskList from "./ask-list";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  return { title: guide ? `${guide.title} · Referensi` : "Referensi" };
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  return (
    <Box p={{ base: "md", sm: "xl" }} maw={820}>
      <Stack gap="md">
        <div>
          <BackLink href="/app/pre-wedding/referensi">Semua referensi</BackLink>
          <Title order={1} fz={{ base: 28, sm: 36 }} fw={300} lts="-0.01em">{guide.title}</Title>
          <Text c="dimmed" mt={4} fz="sm">{guide.minutes} menit baca · isi contoh, belum diverifikasi tim</Text>
        </div>

        <Card>
          <Group gap="xs" mb="sm">
            <ThemeIcon variant="light" color="moss" radius="xl"><IconCircleCheck size={18} /></ThemeIcon>
            <Title order={2} fz="lg">Yang perlu disiapkan</Title>
          </Group>
          <List spacing="xs" fz="sm">{guide.prepare.map((t) => <List.Item key={t}>{t}</List.Item>)}</List>
        </Card>

        <Card>
          <Group gap="xs" mb="sm">
            <ThemeIcon variant="light" color="rosy" radius="xl"><IconBan size={18} /></ThemeIcon>
            <Title order={2} fz="lg">Yang perlu dihindari</Title>
          </Group>
          <List spacing="xs" fz="sm">{guide.avoid.map((t) => <List.Item key={t}>{t}</List.Item>)}</List>
        </Card>

        <Card>
          <Group gap="xs">
            <ThemeIcon variant="light" color="midnight" radius="xl"><IconMessageCircle size={18} /></ThemeIcon>
            <Title order={2} fz="lg">Tanyakan ke vendor</Title>
          </Group>
          <Text fz="sm" c="dimmed" mb="xs" mt={4}>Centang yang sudah kamu tanyakan.</Text>
          <AskList items={guide.ask} />
        </Card>

        <Box>
          <LinkButton href="/app/pre-wedding">Kembali ke daftar kebutuhan</LinkButton>
        </Box>
      </Stack>
    </Box>
  );
}
