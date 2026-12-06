"use client";

import { Checkbox, Stack } from "@mantine/core";
import { useState } from "react";

export default function AskList({ items }: { items: string[] }) {
  const [checked, setChecked] = useState<string[]>([]);
  return (
    <Checkbox.Group value={checked} onChange={setChecked}>
      <Stack gap={0}>
        {items.map((t) => (
          <Checkbox
            key={t}
            value={t}
            label={t}
            color="forest"
            py="sm"
            styles={{
              root: { borderTop: "1px solid var(--mantine-color-beige-3)" },
              label: checked.includes(t) ? { textDecoration: "line-through", color: "var(--mantine-color-dimmed)" } : undefined,
            }}
          />
        ))}
      </Stack>
    </Checkbox.Group>
  );
}
