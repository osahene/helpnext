"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import apiService from "@/utils/axios";
import { Shell, dateOf } from "./ProPage";

// Where Paystack sends the user after paying (callback_url, with
// ?reference=; &app=1 when it was opened from the app's in-app browser). Asks the backend to confirm the payment with Paystack — the
// webhook usually has already, this covers it arriving late.

const card = {
  background: "var(--hoh-bg-ffffff)", borderRadius: "20px", padding: "22px",
  border: "1px solid var(--hoh-line-eee3f7)", boxShadow: "0 8px 30px rgba(0,0,0,0.05)",
};
const hint = { color: "var(--hoh-text-6b7280)", fontSize: "14px", lineHeight: 1.5 };

export default function ProDonePage() {
  const params = useSearchParams();
  const reference = params.get("reference") || params.get("trxref") || "";
  // Opened from the app's in-app browser: the app checks the payment itself.
  const fromApp = params.get("app") === "1";
  const backHint = fromApp
    ? "Close this page to go back to the Help OO Help app."
    : "Go back to the Help OO Help app — it unlocks by itself (pull down to refresh if it hasn’t yet).";
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!reference) {
      setError("We couldn't find that payment.");
      return;
    }
    let tries = 0;
    let timer;
    const check = async () => {
      try {
        const res = await apiService.verifyPayment(reference);
        setResult(res.data);
        // Mobile Money can take a little while to be approved on the phone.
        if (res.data.status === "pending" && tries++ < 10) timer = setTimeout(check, 6000);
      } catch (err) {
        setError(err?.response?.data?.error || "We couldn't check this payment. Refresh to try again.");
      }
    };
    check();
    return () => clearTimeout(timer);
  }, [reference]);

  return (
    <Shell>
      <div style={card}>
        {error && <p style={{ color: "#B71C1C" }}>{error}</p>}
        {!error && !result && <p style={hint}>Checking your payment…</p>}
        {result?.status === "paid" && (
          <>
            <h2 style={{ fontSize: "22px", fontWeight: 800, color: "#1A9E5C" }}>Pro is unlocked</h2>
            <p style={hint}>
              Thank you! Pro is yours until {dateOf(result.pro_until)}. {backHint}
            </p>
          </>
        )}
        {result?.status === "pending" && (
          <>
            <h2 style={{ fontSize: "20px", fontWeight: 800 }}>Waiting for your payment</h2>
            <p style={hint}>
              If you paid with Mobile Money, approve the prompt on your phone. This page updates by itself.
            </p>
          </>
        )}
        {(result?.status === "failed" || result?.status === "abandoned") && (
          <>
            <h2 style={{ fontSize: "20px", fontWeight: 800, color: "#B71C1C" }}>The payment didn’t go through</h2>
            <p style={hint}>
              {result.message ? `${result.message}. ` : ""}Nothing was taken for Pro. You can try again
              {fromApp ? " from the app." : "."}
            </p>
            {!fromApp && <Link href="/pro" style={{ color: "#B8860B", fontWeight: 700 }}>Try again</Link>}
          </>
        )}
      </div>
    </Shell>
  );
}
