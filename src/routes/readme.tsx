import { createFileRoute, redirect } from "@tanstack/react-router";

/**
 * Rute lama /readme dipertahankan sebagai redirect ke /tentang supaya
 * tautan lama (termasuk dari mesin pencari) tidak patah.
 */
export const Route = createFileRoute("/readme")({
  beforeLoad: () => {
    throw redirect({ to: "/tentang" });
  },
  component: () => null,
});
