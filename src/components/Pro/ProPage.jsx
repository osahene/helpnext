"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSelector } from "react-redux";
import apiService from "@/utils/axios";

// Help OO Help Pro, paid through Paystack (EmergencySystem/account/plans.py).
// Reached three ways: signed in on the website; from the apps' "Unlock Pro"
// button, which opens /pro?t=<30-minute signed link> so nobody has to sign
// in again in the browser; or from a 402 ("part of Pro") on Safety
// Companion. Paystack sends the user back to /pro/done.

const GOLD = "#B8860B";
const card = {
  background: "var(--hoh-bg-ffffff)", borderRadius: "20px", padding: "22px",
  border: "1px solid var(--hoh-line-eee3f7)", boxShadow: "0 8px 30px rgba(0,0,0,0.05)", marginBottom: "16px",
};
const hint = { color: "var(--hoh-text-6b7280)", fontSize: "14px", lineHeight: 1.5 };
const input = {
  flex: 1, padding: "12px 14px", borderRadius: "12px", textTransform: "uppercase",
  border: "1px solid var(--hoh-line-dddddd)", fontSize: "15px", background: "var(--hoh-bg-fafafa)",
};

const errorOf = (err, fallback = "Something went wrong. Try again.") =>
  err?.response?.data?.error || err?.response?.data?.detail || fallback;

export const cedis = (pesewas) => {
  const value = pesewas / 100;
  return `GH₵${Number.isInteger(value) ? value : value.toFixed(2)}`;
};

export const dateOf = (iso) =>
  iso ? new Date(iso).toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" }) : "";

const FEATURES = [
  ["Up to 5 emergency contacts", "Free has room for 2. With Pro, every contact you add is alerted."],
  ["Start a journey, any time", "If you don’t arrive in time, your contacts get where you were going."],
  ["Daily check-in", "Tap “I’m fine” once a day. Miss it, and your contacts check on you."],
];

export default function ProPage() {
  const params = useSearchParams();
  const linkToken = params.get("t") || "";
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  const [plan, setPlan] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [period, setPeriod] = useState("year");
  const [code, setCode] = useState("");
  const [studentPrices, setStudentPrices] = useState(null);
  const [codeError, setCodeError] = useState("");
  const [busy, setBusy] = useState(false);
  const [payError, setPayError] = useState("");

  const signedIn = isAuthenticated || Boolean(linkToken);

  const load = useCallback(async () => {
    if (!signedIn) return;
    try {
      const res = await apiService.getPlan(linkToken);
      setPlan(res.data);
      setLoadError("");
    } catch (err) {
      setLoadError(
        err?.response?.status === 401
          ? "This link has expired. Go back to the app and tap Unlock Pro again, or sign in here."
          : errorOf(err, "Could not load your plan. Refresh to try again."),
      );
    }
  }, [linkToken, signedIn]);

  useEffect(() => {
    load();
  }, [load]);

  const applyCode = async () => {
    setCodeError("");
    setStudentPrices(null);
    if (!code.trim()) return;
    try {
      const res = await apiService.getPrices(code.trim());
      setStudentPrices(res.data.prices);
    } catch (err) {
      setCodeError(errorOf(err, "That student code isn't valid."));
    }
  };

  const pay = async () => {
    setBusy(true);
    setPayError("");
    try {
      const res = await apiService.startCheckout({
        period, code: studentPrices ? code.trim() : "", t: linkToken, platform: "web",
      });
      window.location.href = res.data.authorization_url;
    } catch (err) {
      setPayError(errorOf(err, "Could not start the payment. Try again."));
      setBusy(false);
    }
  };

  if (!signedIn) {
    return (
      <Shell>
        <div style={card}>
          <h2 style={{ fontSize: "20px", fontWeight: 800, marginBottom: "8px" }}>Sign in to unlock Pro</h2>
          <p style={hint}>
            Pro is added to your Help OO Help account, so sign in first. In the app, you can also
            tap <b>Unlock Pro</b> in the menu to come here already signed in.
          </p>
          <Link href="/auth/login?redirect=/pro" style={{ ...payButton(false), display: "block", textAlign: "center", marginTop: "16px" }}>
            Sign in
          </Link>
        </div>
      </Shell>
    );
  }

  const prices = studentPrices || (plan?.prices || []).filter((p) => !p.student);
  const chosen = prices.find((p) => p.period === period);
  const monthly = prices.find((p) => p.period === "month");
  const yearly = prices.find((p) => p.period === "year");

  return (
    <Shell>
      {loadError && <div style={{ ...card, color: "#B71C1C" }}>{loadError}</div>}
      {!plan && !loadError && <div style={{ ...card, ...hint }}>Loading…</div>}

      {plan?.is_pro && (
        <div style={card}>
          <h2 style={{ fontSize: "20px", fontWeight: 800 }}>
            {plan.plan === "pioneer" ? "You’re a Pioneer" : "Pro is on"}
          </h2>
          <p style={hint}>
            {plan.plan === "pioneer"
              ? "Everything in Pro is yours, for good. Thank you for being with us from the start."
              : `Pro is yours until ${dateOf(plan.pro_until)}. Paying again now adds the new time after that date.`}
          </p>
        </div>
      )}

      {plan && plan.plan !== "pioneer" && (
        <>
          <div style={card}>
            {plan.name && <p style={{ ...hint, marginBottom: "6px" }}>Hello {plan.name},</p>}
            <h2 style={{ fontSize: "22px", fontWeight: 800, marginBottom: "12px" }}>
              {plan.is_pro ? "Renew Pro" : "Unlock Pro"}
            </h2>
            {FEATURES.map(([title, body]) => (
              <div key={title} style={{ marginBottom: "10px" }}>
                <div style={{ fontWeight: 700 }}>✓ {title}</div>
                <div style={hint}>{body}</div>
              </div>
            ))}
            {!plan.is_pro && (
              <p style={{ ...hint, marginTop: "8px" }}>
                On Free you have {plan.free_journeys_left} journey(s) and {plan.free_checkin_days_left} day(s)
                of daily check-in left to try.
              </p>
            )}
          </div>

          <div style={card}>
            <div style={{ display: "flex", gap: "10px", marginBottom: "16px" }}>
              {[["month", monthly, "Monthly"], ["year", yearly, "Yearly"]].map(([key, price, title]) =>
                price ? (
                  <button key={key} type="button" onClick={() => setPeriod(key)} style={{
                    flex: 1, padding: "14px", borderRadius: "14px", cursor: "pointer", textAlign: "left",
                    border: `2px solid ${period === key ? GOLD : "var(--hoh-line-dddddd)"}`,
                    background: "var(--hoh-bg-ffffff)",
                  }}>
                    <div style={{ fontWeight: 700 }}>{title}</div>
                    <div style={{ fontSize: "22px", fontWeight: 800 }}>{cedis(price.amount)}</div>
                    <div style={hint}>a {key}</div>
                  </button>
                ) : null,
              )}
            </div>

            <label style={{ display: "block", fontWeight: 700, fontSize: "14px", marginBottom: "6px" }}>
              Student code (optional)
            </label>
            <div style={{ display: "flex", gap: "8px" }}>
              <input
                value={code}
                onChange={(e) => { setCode(e.target.value); setStudentPrices(null); setCodeError(""); }}
                placeholder="STU-XXXXXX"
                style={input}
              />
              <button type="button" onClick={applyCode} style={{
                padding: "0 16px", borderRadius: "12px", border: `1px solid ${GOLD}`, cursor: "pointer",
                background: "var(--hoh-bg-ffffff)", color: GOLD, fontWeight: 700,
              }}>
                Apply
              </button>
            </div>
            {codeError && <p style={{ color: "#B71C1C", fontSize: "13px", marginTop: "6px" }}>{codeError}</p>}
            {studentPrices && (
              <p style={{ color: "#1A9E5C", fontSize: "13px", marginTop: "6px" }}>Student price applied.</p>
            )}

            <button type="button" disabled={busy || !chosen} onClick={pay} style={{ ...payButton(busy), marginTop: "18px" }}>
              {busy ? "Opening Paystack…" : `Pay ${chosen ? cedis(chosen.amount) : ""} with Paystack`}
            </button>
            {payError && <p style={{ color: "#B71C1C", fontSize: "13px", marginTop: "8px" }}>{payError}</p>}
            <p style={{ ...hint, fontSize: "12px", marginTop: "10px", textAlign: "center" }}>
              Mobile Money (MTN, Telecel, AirtelTigo), card or Apple Pay, secured by Paystack. Paid ahead for the {period}; nothing renews or charges you by itself.
              We’ll remind you before it ends.
            </p>
          </div>
        </>
      )}
    </Shell>
  );
}

const payButton = (busy) => ({
  width: "100%", padding: "15px", borderRadius: "14px", border: "none", cursor: busy ? "default" : "pointer",
  background: GOLD, color: "#fff", fontWeight: 700, fontSize: "16px", opacity: busy ? 0.7 : 1,
});

export function Shell({ children }) {
  return (
    <div style={{ maxWidth: "560px", margin: "0 auto", padding: "110px 16px 60px" }}>
      <h1 style={{ fontSize: "28px", fontWeight: 800, marginBottom: "18px", color: "var(--hoh-text-0f1b3e)" }}>
        Help OO Help Pro
      </h1>
      {children}
    </div>
  );
}
