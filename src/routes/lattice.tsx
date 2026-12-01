import { createFileRoute } from "@tanstack/react-router";
import { LatticeApp } from "@/components/lattice-app";

export const Route = createFileRoute("/lattice")({ component: LatticeApp });
