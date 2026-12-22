import React, { Suspense } from "react";
import ProPage from "@/components/Pro/ProPage";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ProPage />
    </Suspense>
  );
}
