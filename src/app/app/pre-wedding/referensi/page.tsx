import { Box, Paper, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import type { Metadata } from "next";
import { GUIDES } from "../data";
import { BackLink, GuideCard } from "../links";
import "../pre-wedding.css";

export const metadata: Metadata = {
  title: "Referensi Pre-Wedding",
  description: "Panduan singkat memilih vendor: apa yang disiapkan, dihindari, dan ditanyakan.",
};

export default function ReferensiPage() {
  return (
    <Box p={{ base: "md", sm: "xl" }} maw={820}>
      <Stack gap="lg">
        <div>
          <BackLink href="/app/pre-wedding">Pre-Wedding Checklist</BackLink>
          <Text className="eyebrow">Panduan</Text>
          <Title order={1} fz={{ base: 30, sm: 40 }} fw={300} lts="-0.01em">Referensi</Title>
          <Text c="dimmed" mt={4}>
            Panduan singkat: apa yang dibutuhkan, apa yang dihindari, dan apa yang perlu ditanyakan saat memilih vendor.
          </Text>
        </div>
        <Paper px="md" py="xs" radius="md" bg="beige.2">
          <Text fz="xs" c="forest.8">Isi panduan masih contoh dan belum diverifikasi tim.</Text>
        </Paper>
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
          {GUIDES.map((g) => (
            <GuideCard key={g.slug} href={`/app/pre-wedding/referensi/${g.slug}`} slug={g.slug} title={g.title} meta={`${g.minutes} menit baca · ${g.ask.length} pertanyaan`} />
          ))}
        </SimpleGrid>
      </Stack>
    </Box>
  );
}
