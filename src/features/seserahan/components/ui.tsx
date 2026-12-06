"use client";

import {
  Badge,
  Button as MButton,
  Chip,
  Drawer,
  Group,
  Input,
  NumberInput,
  Paper,
  Select,
  Stack,
  Switch,
  Text,
  TextInput,
} from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";

// ---------- Sheet: bottom sheet di HP, panel kanan di desktop ----------

export function Sheet({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const desktop = useMediaQuery("(min-width: 62em)");
  return (
    <Drawer
      opened={open}
      onClose={onClose}
      position={desktop ? "right" : "bottom"}
      size={desktop ? 480 : "92%"}
      radius={desktop ? 0 : "lg"}
      zIndex={300}
      title={
        <Stack gap={2}>
          <Text fw={500} fz="xl" ff="heading" c="forest.8" lh={1.3}>{title}</Text>
          {subtitle && <Text fz="sm" c="dimmed" component="div">{subtitle}</Text>}
        </Stack>
      }
      styles={{
        title: { flex: 1, minWidth: 0, marginRight: 12 },
        body: { paddingBottom: footer ? 0 : undefined },
      }}
    >
      {children}
      {footer && <div className="ss-foot">{footer}</div>}
    </Drawer>
  );
}

// ---------- Form ----------

export function Field({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <Input.Wrapper label={label} description={hint} inputWrapperOrder={["label", "input", "description"]}>
      <div style={{ marginTop: 4 }}>{children}</div>
    </Input.Wrapper>
  );
}

export function MoneyInput({
  value,
  onChange,
  placeholder = "0",
  id,
  label,
  hint,
}: {
  value: number | null;
  onChange: (v: number | null) => void;
  placeholder?: string;
  id?: string;
  label?: string;
  hint?: ReactNode;
}) {
  return (
    <TextInput
      id={id}
      label={label}
      description={hint}
      inputWrapperOrder={["label", "input", "description"]}
      inputMode="numeric"
      leftSection={<Text fz="sm" c="dimmed">Rp</Text>}
      leftSectionWidth={40}
      styles={{ input: { fontVariantNumeric: "tabular-nums" } }}
      placeholder={placeholder}
      value={value === null ? "" : value.toLocaleString("id-ID")}
      onChange={(e) => {
        const digits = e.currentTarget.value.replace(/\D/g, "");
        onChange(digits ? Number(digits) : null);
      }}
    />
  );
}

export function Stepper({ value, onChange, min = 1, label }: { value: number; onChange: (v: number) => void; min?: number; label?: string }) {
  return (
    <NumberInput
      label={label}
      value={value}
      min={min}
      allowDecimal={false}
      allowNegative={false}
      clampBehavior="strict"
      onChange={(v) => typeof v === "number" && onChange(v)}
    />
  );
}

export type Option<T extends string> = { value: T; label: ReactNode };

/** Pilihan tunggal berbentuk chip (bisa turun baris). */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  options: Option<T>[];
  label: string;
}) {
  return (
    <Chip.Group multiple={false} value={value} onChange={(v) => onChange(v as T)}>
      <Group gap={8} role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <Chip key={o.value} value={o.value} variant="outline" color="forest" size="sm" radius="xl">
            {o.label}
          </Chip>
        ))}
      </Group>
    </Chip.Group>
  );
}

/** Dropdown Mantine; value "" dipetakan ke sentinel karena Mantine Select tidak menerima string kosong. */
const NONE = "__none";
export function SelectField({
  label,
  value,
  onChange,
  data,
  hint,
  placeholder,
  id,
  disabled,
  ariaLabel,
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  data: { value: string; label: string }[];
  hint?: ReactNode;
  placeholder?: string;
  id?: string;
  disabled?: boolean;
  ariaLabel?: string;
}) {
  return (
    <Select
      id={id}
      label={label}
      aria-label={ariaLabel}
      description={hint}
      inputWrapperOrder={["label", "input", "description"]}
      value={value === "" ? NONE : value}
      onChange={(v) => onChange(!v || v === NONE ? "" : v)}
      data={data.map((d) => ({ value: d.value === "" ? NONE : d.value, label: d.label }))}
      allowDeselect={false}
      placeholder={placeholder}
      disabled={disabled}
      comboboxProps={{ zIndex: 400 }}
    />
  );
}

export function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode; hint?: ReactNode }) {
  return (
    <Paper withBorder px="md" py="sm" radius="md" bg="white">
      <Switch
        checked={checked}
        onChange={(e) => onChange(e.currentTarget.checked)}
        label={label}
        description={hint}
        labelPosition="left"
        color="forest"
        styles={{ body: { justifyContent: "space-between", width: "100%" }, labelWrapper: { flex: 1 } }}
      />
    </Paper>
  );
}

// ---------- Display ----------

export function Pill({ color = "gray", children }: { color?: string; children: ReactNode }) {
  return (
    <Badge color={color} variant="light" size="md">
      {children}
    </Badge>
  );
}

export function Button({
  children,
  onClick,
  variant = "ghost",
  disabled,
  className,
  type = "button",
  fullWidth,
  leftSection,
  color,
  size,
  ...rest
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "soft" | "danger";
  disabled?: boolean;
  className?: string;
  type?: "button" | "submit";
  fullWidth?: boolean;
  leftSection?: ReactNode;
  color?: string;
  size?: string;
  "aria-label"?: string;
}) {
  const v = {
    primary: { variant: "filled", color: "forest" },
    ghost: { variant: "default", color: undefined },
    soft: { variant: "light", color: "forest" },
    danger: { variant: "subtle", color: "red" },
  }[variant];
  return (
    <MButton
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={className}
      fullWidth={fullWidth}
      leftSection={leftSection}
      variant={v.variant}
      color={color ?? v.color}
      size={size}
      {...rest}
    >
      {children}
    </MButton>
  );
}

// ---------- Toast ----------

let toastMsg: { id: number; text: string } | null = null;
const toastListeners = new Set<() => void>();

export function toast(text: string) {
  toastMsg = { id: Date.now(), text };
  toastListeners.forEach((l) => l());
}

export function Toaster() {
  const msg = useSyncExternalStore(
    (l) => {
      toastListeners.add(l);
      return () => toastListeners.delete(l);
    },
    () => toastMsg,
    () => null,
  );
  const [hiddenId, setHiddenId] = useState<number | null>(null);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setHiddenId(msg.id), 2600);
    return () => clearTimeout(t);
  }, [msg]);
  if (!msg || hiddenId === msg.id) return null;
  return (
    <div className="ss-toast" role="status" key={msg.id}>
      <Paper shadow="md" radius="xl" px="lg" py={10} bg="forest.8" c="beige.2" fz="sm">
        {msg.text}
      </Paper>
    </div>
  );
}
