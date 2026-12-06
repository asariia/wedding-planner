"use client";

import {
  ActionIcon,
  AppShell,
  Avatar,
  Badge,
  Box,
  Center,
  Drawer,
  Group,
  Loader,
  NavLink,
  ScrollArea,
  Stack,
  Text,
  Tooltip,
  UnstyledButton,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconDots, IconLogout } from "@tabler/icons-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ROLE_COLOR, ROLE_LABEL, initials, logout, useSession, type Account } from "@/lib/auth";
import { MOBILE_ITEMS, NAV_ITEMS, isActive } from "./nav";
import "./app-shell.css";

function ProfileAvatar({ account, size }: { account: Account; size: number }) {
  return (
    <Avatar size={size} radius="xl" color={ROLE_COLOR[account.role]} variant="filled" className="ws-avatar">
      {initials(account.name)}
    </Avatar>
  );
}

function Sidebar({ account, pathname }: { account: Account; pathname: string }) {
  // Menu yang diklik langsung dianggap aktif (tab mulai meluncur) tanpa menunggu halaman selesai dimuat.
  const [pending, setPending] = useState<{ href: string; from: string } | null>(null);
  const activeHref = pending && pending.from === pathname ? pending.href : NAV_ITEMS.find((i) => isActive(pathname, i.href))?.href;

  const navRef = useRef<HTMLElement>(null);
  const indicatorRef = useRef<HTMLDivElement>(null);

  // Posisikan "tab" beige di belakang menu aktif; perpindahannya dianimasikan lewat CSS transition.
  useLayoutEffect(() => {
    const ind = indicatorRef.current;
    const el = navRef.current?.querySelector<HTMLElement>("[data-active]");
    if (!ind) return;
    if (!el) {
      ind.dataset.hidden = "true";
      return;
    }
    delete ind.dataset.hidden;
    ind.style.transform = `translateY(${el.offsetTop}px)`;
    ind.style.height = `${el.offsetHeight}px`;
    // Posisi pertama langsung, tanpa animasi; setelah itu baru meluncur.
    if (!ind.dataset.ready) requestAnimationFrame(() => (ind.dataset.ready = "true"));
  }, [activeHref]);

  return (
    <>
      <Stack align="center" gap={4} px="xs" pt="lg" pb={0}>
        <ProfileAvatar account={account} size={56} />
        <Text fw={600} fz="sm" c="forest.8" ta="center" lh={1.2} mt={6} ff="heading">{account.nickname}</Text>
        <Text fz={10} c="forest.8" ta="center" lh={1.25} opacity={0.8}>{ROLE_LABEL[account.role]}</Text>
      </Stack>

      <AppShell.Section grow component={ScrollArea} scrollbarSize={4} type="hover">
        <nav aria-label="Navigasi utama" className="ws-nav" ref={navRef}>
          <div className="ws-indicator" ref={indicatorRef} aria-hidden="true" />
          {NAV_ITEMS.map((item) => {
            const active = item.href === activeHref;
            const content = (
              <>
                <span className="ws-icon"><item.icon size={20} stroke={1.7} /></span>
                <span className="ws-label">{item.label}</span>
              </>
            );
            return item.soon ? (
              <Tooltip key={item.href} label="Segera hadir" position="right" withArrow>
                <span className="ws-item" data-soon aria-disabled="true">{content}</span>
              </Tooltip>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className="ws-item"
                data-active={active || undefined}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                onClick={() => setPending({ href: item.href, from: pathname })}
              >
                {content}
              </Link>
            );
          })}
        </nav>
      </AppShell.Section>

      <AppShell.Section py="md">
        <Center>
          <Tooltip label="Keluar" position="right" withArrow>
            <ActionIcon variant="subtle" color="forest.8" size="lg" radius="md" onClick={logout} aria-label="Keluar">
              <IconLogout size={20} stroke={1.7} />
            </ActionIcon>
          </Tooltip>
        </Center>
      </AppShell.Section>
    </>
  );
}

function MobileBar({ account }: { account: Account }) {
  return (
    <Group className="ws-topbar" hiddenFrom="sm" gap="sm" wrap="nowrap">
      <ProfileAvatar account={account} size={36} />
      <div style={{ minWidth: 0 }}>
        <Text fw={600} fz="sm" c="forest.8" lh={1.2} ff="heading">{account.nickname}</Text>
        <Text fz="xs" c="forest.8" lh={1.2} opacity={0.8}>{ROLE_LABEL[account.role]}</Text>
      </div>
    </Group>
  );
}

function BottomNav({ pathname, onMore }: { pathname: string; onMore: () => void }) {
  return (
    <Box component="nav" aria-label="Navigasi" className="ws-bottom" hiddenFrom="sm">
      {MOBILE_ITEMS.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <UnstyledButton key={item.href} component={Link} href={item.href} className="ws-bitem" data-active={active || undefined} aria-current={active ? "page" : undefined}>
            <item.icon size={22} stroke={1.7} />
            <span>{item.short}</span>
          </UnstyledButton>
        );
      })}
      <UnstyledButton className="ws-bitem" onClick={onMore}>
        <IconDots size={22} stroke={1.7} />
        <span>Lainnya</span>
      </UnstyledButton>
    </Box>
  );
}

function MoreDrawer({ opened, onClose, pathname, account }: { opened: boolean; onClose: () => void; pathname: string; account: Account }) {
  return (
    <Drawer opened={opened} onClose={onClose} position="bottom" size="auto" radius="lg" title="Semua menu" hiddenFrom="sm">
      <Stack gap={4} pb="md">
        {NAV_ITEMS.map((item) =>
          item.soon ? (
            <NavLink
              key={item.href}
              label={item.label}
              leftSection={<item.icon size={20} stroke={1.7} />}
              rightSection={<Badge size="xs" variant="light" color="gray">Segera</Badge>}
              disabled
              style={{ borderRadius: 10 }}
            />
          ) : (
            <NavLink
              key={item.href}
              component={Link}
              href={item.href}
              label={item.label}
              leftSection={<item.icon size={20} stroke={1.7} />}
              active={isActive(pathname, item.href)}
              onClick={onClose}
              variant="light"
              color="moss"
              style={{ borderRadius: 10 }}
            />
          ),
        )}
        <NavLink
          component="button"
          label="Keluar"
          description={`Masuk sebagai ${account.name}`}
          leftSection={<IconLogout size={20} stroke={1.7} />}
          onClick={logout}
          c="red.8"
          mt="sm"
          style={{ borderRadius: 10 }}
        />
      </Stack>
    </Drawer>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const session = useSession();
  const [moreOpened, more] = useDisclosure(false);

  // Belum login → ke halaman login.
  useEffect(() => {
    if (session === null) router.replace("/login");
  }, [session, router]);

  if (!session) {
    return (
      <Center mih="100vh" bg="#fdfcf5">
        <Loader color="forest" aria-label="Memuat" />
      </Center>
    );
  }

  return (
    <AppShell navbar={{ width: 112, breakpoint: "sm", collapsed: { mobile: true } }} padding={0} withBorder={false}>
      <AppShell.Navbar className="ws-sidebar">
        <Sidebar account={session} pathname={pathname} />
      </AppShell.Navbar>

      <AppShell.Main className="ws-main">
        <MobileBar account={session} />
        {/* key = pathname → tiap pindah halaman, konten di-mount ulang dan animasi masuk diputar lagi. */}
        <div key={pathname} className="ws-page">{children}</div>
      </AppShell.Main>

      <BottomNav pathname={pathname} onMore={more.open} />
      <MoreDrawer opened={moreOpened} onClose={more.close} pathname={pathname} account={session} />
    </AppShell>
  );
}
