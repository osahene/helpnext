"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSelector } from "react-redux";
import apiService from "@/utils/axios";

// Help OO Help Pro, paid through Paystack (EmergencySystem/account/plans.py).
// The only place Pro is sold: the store apps may not sell it or point here
// (settings.PRO_LINK_PLATFORMS is empty), so users come from SMS reminders,
// social media and the website. /pro?t=<signed link> still works for old
// links. Paystack sends the user back to /pro/done.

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

// Prices, student prices and each plan's benefits are set in the admin
// portal (PlanSettings) and read from /account/billing/prices/.
export function PlanCompare({ plans }) {
  if (!plans) return null;
  const price = (period, student) =>
    (plans.all_prices || plans.prices || []).find((p) => p.period === period && p.student === student);
  const column = (title, badge, lines, footer, gold) => (
    <div style={{
      flex: "1 1 220px", border: `1px solid ${gold ? GOLD : "var(--hoh-line-eee3f7)"}`, borderRadius: "16px",
      padding: "16px", background: "var(--hoh-bg-ffffff)",
    }}>
      <div style={{ fontWeight: 800, fontSize: "17px" }}>{title}</div>
      <span style={{
        display: "inline-block", margin: "6px 0 10px", padding: "2px 10px", borderRadius: "999px", fontSize: "12px",
        fontWeight: 700, background: gold ? GOLD : "var(--hoh-bg-fafafa)", color: gold ? "#fff" : "inherit",
      }}>{badge}</span>
      {lines.map((line) => (
        <div key={line} style={{ display: "flex", gap: "8px", marginBottom: "6px", fontSize: "14px" }}>
          <span style={{ color: GOLD, fontWeight: 800 }}>✓</span><span>{line}</span>
        </div>
      ))}
      <div style={{ ...hint, borderTop: "1px solid var(--hoh-line-eee3f7)", marginTop: "10px", paddingTop: "8px", fontWeight: 700 }}>
        {footer}
      </div>
    </div>
  );
  const month = price("month", false), year = price("year", false);
  const sMonth = price("month", true), sYear = price("year", true);
  return (
    <div style={card}>
      <h2 style={{ fontSize: "20px", fontWeight: 800, marginBottom: "12px" }}>Free and Pro</h2>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
        {column("Free", "FREE", plans.free_benefits || [], "GH₵0 — for good")}
        {column("Pro", "PRO", plans.pro_benefits || [],
          month && year ? `${cedis(month.amount)} a month or ${cedis(year.amount)} a year` : "", true)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", marginTop: "12px" }}>
        {sMonth && sYear && (
          <div style={{ flex: "1 1 220px", borderRadius: "14px", padding: "12px 14px", background: "#0f1b3e", color: "#fff" }}>
            <div style={{ fontWeight: 800, fontSize: "13px", letterSpacing: "0.5px" }}>STUDENTS</div>
            <div style={{ fontWeight: 800, fontSize: "18px" }}>{cedis(sMonth.amount)} / month</div>
            <div style={{ fontSize: "13px", opacity: 0.85 }}>or {cedis(sYear.amount)} / year, with a student code</div>
          </div>
        )}
        {month && year && (
          <div style={{ flex: "1 1 220px", borderRadius: "14px", padding: "12px 14px", background: "#0f1b3e", color: "#fff" }}>
            <div style={{ fontWeight: 800, fontSize: "13px", letterSpacing: "0.5px" }}>EVERYONE ELSE</div>
            <div style={{ fontWeight: 800, fontSize: "18px" }}>{cedis(month.amount)} / month</div>
            <div style={{ fontSize: "13px", opacity: 0.85 }}>or {cedis(year.amount)} / year</div>
          </div>
        )}
      </div>
      {plans.student_note && <p style={{ ...hint, marginTop: "10px", fontSize: "13px" }}>{plans.student_note}</p>}
    </div>
  );
}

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
  const [plans, setPlans] = useState(null);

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
          ? "This link has expired. Sign in here to continue."
          : errorOf(err, "Could not load your plan. Refresh to try again."),
      );
    }
  }, [linkToken, signedIn]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    apiService.getPrices("").then((res) => setPlans(res.data)).catch(() => {});
  }, []);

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
      // Only ever leave for Paystack's own checkout page.
      const url = new URL(res.data.authorization_url);
      if (url.protocol !== "https:" || !/(^|\.)paystack\.(com|co)$/.test(url.hostname)) {
        throw new Error("Unexpected payment page.");
      }
      window.location.href = url.toString();
    } catch (err) {
      setPayError(errorOf(err, "Could not start the payment. Try again."));
      setBusy(false);
    }
  };

  if (!signedIn) {
    return (
      <Shell>
        <PlanCompare plans={plans} />
        <div style={card}>
          <h2 style={{ fontSize: "20px", fontWeight: 800, marginBottom: "8px" }}>Sign in to unlock Pro</h2>
          <p style={hint}>
            Pro is added to your Help OO Help account, so sign in with the same phone number or
            email you use in the app. Once you’ve paid, Pro shows in the app straight away.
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
            <p style={hint}>Everything in Free, plus Safety Companion — see what’s included below.</p>
            {!plan.is_pro && (
              <p style={{ ...hint, marginTop: "8px" }}>
                On Free you have {plan.free_journeys_left} journey(s) and {plan.free_checkin_days_left} day(s)
                of daily check-in left to try.
              </p>
            )}
          </div>

          <PlanCompare plans={plans} />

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
            {studentPrices ? (
              <p style={{ color: "#1A9E5C", fontSize: "13px", marginTop: "6px" }}>Student price applied.</p>
            ) : (() => {
              const sm = (plans?.all_prices || []).find((p) => p.student && p.period === "month");
              const sy = (plans?.all_prices || []).find((p) => p.student && p.period === "year");
              return sm && sy ? (
                <p style={{ ...hint, fontSize: "13px", marginTop: "6px" }}>
                  Students pay {cedis(sm.amount)} a month or {cedis(sy.amount)} a year with a code.
                </p>
              ) : null;
            })()}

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
