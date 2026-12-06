"use client";

import {
  Alert,
  Avatar,
  Badge,
  Box,
  Button,
  Center,
  Divider,
  Group,
  Loader,
  Paper,
  PasswordInput,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
  Title,
  UnstyledButton,
} from "@mantine/core";
import { IconAlertCircle, IconHeartHandshake, IconLogin2 } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ACCOUNTS, ROLE_COLOR, ROLE_LABEL, initials, login, useSession, type Account } from "@/lib/auth";
import "./login.css";

export function LoginForm() {
  const router = useRouter();
  const session = useSession();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Sudah login → langsung ke dashboard.
  useEffect(() => {
    if (session) router.replace("/app");
  }, [session, router]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!login(username, password)) setError("Username atau password salah. Coba pakai salah satu akun demo di bawah.");
  }

  function pick(acc: Account) {
    setUsername(acc.username);
    setPassword(acc.password);
    setError(null);
  }

  if (session !== null) {
    return (
      <Center mih="100vh" className="lg-page">
        <Loader color="forest" aria-label="Memuat" />
      </Center>
    );
  }

  return (
    <Box className="lg-page">
      <div className="lg-shell">
        <aside className="lg-hero" aria-hidden="true">
          <ThemeIcon size={52} radius="xl" variant="outline" color="forest.8" c="forest.8">
            <IconHeartHandshake size={26} stroke={1.3} />
          </ThemeIcon>
          <div>
            <Title order={1} c="forest.8" fz={{ base: 30, md: 42 }} fw={300} lh={1.15} lts="-0.02em">
              Nikah tetap chill,
              <br />
              semua ke-track.
            </Title>
            <Text c="forest.7" mt="sm" maw={340}>
              Checklist, budget, administrasi, seserahan, sampai hari H. Dikerjakan berdua, di satu tempat.
            </Text>
          </div>
          <Text c="forest.6" fz="xs">Wedding Planner · Prototype</Text>
        </aside>

        <Paper component="main" className="lg-card" p={{ base: "lg", sm: "xl" }} shadow="lg">
          <Stack gap="lg">
            <div>
              <Text className="eyebrow">Selamat datang</Text>
              <Title order={2} mt={6} fz={28} fw={400}>Masuk ke akunmu</Title>
              <Text c="dimmed" fz="sm" mt={4}>Kamu dan pasangan berbagi satu rencana pernikahan yang sama.</Text>
            </div>

            <form onSubmit={submit}>
              <Stack gap="md">
                <TextInput
                  label="Username"
                  placeholder="mis. raka"
                  size="md"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => { setUsername(e.currentTarget.value); setError(null); }}
                  required
                />
                <PasswordInput
                  label="Password"
                  placeholder="Password"
                  size="md"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => { setPassword(e.currentTarget.value); setError(null); }}
                  required
                />
                {error && (
                  <Alert color="red" variant="light" icon={<IconAlertCircle size={18} />} role="alert">
                    {error}
                  </Alert>
                )}
                <Button type="submit" size="md" fullWidth leftSection={<IconLogin2 size={18} />}>
                  Masuk
                </Button>
              </Stack>
            </form>

            <Divider label="Akun demo, klik untuk mengisi" labelPosition="center" />

            <SimpleGrid cols={{ base: 1, xs: 2 }} spacing="sm">
              {ACCOUNTS.map((acc) => (
                <UnstyledButton key={acc.username} className="lg-demo" onClick={() => pick(acc)} data-active={username === acc.username || undefined}>
                  <Group gap="sm" wrap="nowrap">
                    <Avatar color={ROLE_COLOR[acc.role]} variant="filled" radius="xl">{initials(acc.name)}</Avatar>
                    <div style={{ minWidth: 0 }}>
                      <Text fw={600} fz="sm" truncate>{acc.name}</Text>
                      <Badge size="xs" variant="light" color={ROLE_COLOR[acc.role]} mt={2}>{ROLE_LABEL[acc.role]}</Badge>
                      <Text fz="xs" c="dimmed" mt={4}>{acc.username} / {acc.password}</Text>
                    </div>
                  </Group>
                </UnstyledButton>
              ))}
            </SimpleGrid>
          </Stack>
        </Paper>
      </div>
    </Box>
  );
}
