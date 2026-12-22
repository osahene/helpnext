import React, { Suspense } from "react";
import ProDonePage from "@/components/Pro/ProDonePage";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ProDonePage />
    </Suspense>
  );
}
