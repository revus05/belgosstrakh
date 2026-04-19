"use client";

import dynamic from "next/dynamic";
import { MapPin } from "lucide-react";
import type { BranchMapData } from "./branch-map";

const BranchMapDynamic = dynamic(() => import("./branch-map"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full bg-muted animate-pulse flex items-center justify-center">
      <MapPin className="h-6 w-6 text-muted-foreground animate-bounce" />
    </div>
  ),
});

export function BranchMapWrapper({ branches }: { branches: BranchMapData[] }) {
  return <BranchMapDynamic branches={branches} />;
}
