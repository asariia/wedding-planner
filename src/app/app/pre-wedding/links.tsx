"use client";

// Pembungkus client: `component={Link}` tidak boleh dikirim dari Server Component.
import { Anchor, Button, Card, Group, Text, ThemeIcon } from "@mantine/core";
import { IconArrowLeft, IconCamera } from "@tabler/icons-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { GUIDE_ICON } from "./icons";

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Anchor component={Link} href={href} c="dimmed" fz="sm" mb="xs" display="inline-flex" style={{ alignItems: "center", gap: 4 }}>
      <IconArrowLeft size={16} /> {children}
    </Anchor>
  );
}

export function LinkButton({ href, children }: { href: string; children: ReactNode }) {
  return <Button component={Link} href={href}>{children}</Button>;
}

export function GuideCard({ href, slug, title, meta }: { href: string; slug: string; title: string; meta: string }) {
  const GIcon = GUIDE_ICON[slug] ?? IconCamera;
  return (
    <Card component={Link} href={href} p="md" className="pw-row">
      <Group gap="md" wrap="nowrap">
        <ThemeIcon size={44} radius="xl" variant="light" color="rosy">
          <GIcon size={22} stroke={1.5} />
        </ThemeIcon>
        <div>
          <Text fw={500} ff="heading" c="forest.8">{title}</Text>
          <Text fz="xs" c="dimmed">{meta}</Text>
        </div>
      </Group>
    </Card>
  );
}
