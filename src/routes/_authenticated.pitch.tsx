import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/pitch")({
  beforeLoad: () => {
    throw redirect({ to: "/school" });
  },
  component: () => null,
});
