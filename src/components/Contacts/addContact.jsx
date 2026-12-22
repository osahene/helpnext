"use client";
import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { createContact } from "@/redux/userSlice";
import toast from "react-hot-toast";
import CountryDropdown from "@/utils/countryDropdown";
import { DEFAULT_COUNTRY, sanitizePhoneInput } from "@/utils/phone";


// The same six as the home page's alert cards (Cards/pageCards.jsx), so every
// card has contacts who can receive it.
const situations = ["Health Crisis", "Robbery Attack", "Fire Outbreak", "Flood Alert", "Safety Companion", "Accident Alert"];

const situationColors = {
  "Health Crisis": "#1A9E5C",
  "Robbery Attack": "#CC2222",
  "Fire Outbreak": "#E8500A",
  "Flood Alert": "#0A72C4",
  "Safety Companion": "#7B22CE",
  "Accident Alert": "#8B5C00",
};

const SectionLabel = ({ color, label }) => (
  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
    <div style={{ width: "4px", height: "16px", background: color, borderRadius: "2px" }} />
    <p style={{ color, fontSize: "11px", fontWeight: 700, letterSpacing: "1.4px" }}>
      {label.toUpperCase()}
    </p>
  </div>
);

const InputField = ({ label, icon, error, ...props }) => (
  <div>
    <label style={{ display: "block", color: "var(--hoh-text-0f1b3e)", fontSize: "13px", fontWeight: 600, marginBottom: "6px" }}>
      {label}
    </label>
    <div style={{ position: "relative" }}>
      <span style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--hoh-text-8b94b2)" }}>
        {icon}
      </span>
      <input
        {...props}
        style={{
          width: "100%",
          padding: "13px 14px 13px 42px",
          borderRadius: "14px",
          border: `1px solid ${error ? "#f87171" : "var(--hoh-line-dde3f5)"}`,
          background: "var(--hoh-bg-ffffff)",
          color: "var(--hoh-text-0f1b3e)",
          fontSize: "14px",
          fontWeight: 500,
          outline: "none",
          boxSizing: "border-box",
          transition: "border-color 0.2s",
        }}
        onFocus={(e) => (e.target.style.borderColor = "#2C5FD4")}
        onBlur={(e) => (e.target.style.borderColor = error ? "#f87171" : "var(--hoh-line-dde3f5)")}
      />
    </div>
    {error && <p style={{ color: "#ef4444", fontSize: "11.5px", marginTop: "4px" }}>{error}</p>}
  </div>
);

export default function AddContacts() {
  const [selectedCountry, setSelectedCountry] = useState(DEFAULT_COUNTRY);
  const [selectedSituations, setSelectedSituations] = useState([]);
  const [formData, setFormData] = useState({
    first_name: "", last_name: "", email_address: "", phone_number: "", relation: "",
  });
  const dispatch = useDispatch();

  const validateEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  const validatePhone = (p) => /^[1-9]\d{5,14}$/.test(p || "");

  const errors = {
    first_name: formData.first_name && formData.first_name.trim() === "" ? "Required" : null,
    last_name: formData.last_name && formData.last_name.trim() === "" ? "Required" : null,
    email_address: formData.email_address && !validateEmail(formData.email_address) ? "Invalid email" : null,
    phone_number: formData.phone_number && !validatePhone(formData.phone_number) ? "Invalid phone" : null,
    relation: formData.relation && formData.relation.trim() === "" ? "Required" : null,
  };

  const isValid = formData.first_name.trim() && formData.last_name.trim() &&
    validatePhone(formData.phone_number) &&
    formData.relation.trim() && selectedSituations.length > 0;

  const formChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const toggleSituation = (s) =>
    setSelectedSituations((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const result = await dispatch(
        createContact({
          ...formData,
          phone_number: sanitizePhoneInput(formData.phone_number, selectedCountry.code),
          country_code: selectedCountry.code,
          situations: selectedSituations,
        })
      );

      if (createContact.fulfilled.match(result)) {
        // Clear fields on success
        setFormData({
          first_name: "",
          last_name: "",
          email_address: "",
          phone_number: "",
          relation: ""
        });
        setSelectedSituations([]);

        toast.success(result.payload?.message || "Contact created successfully.", { duration: 5000 });
      } else {
        // 2. The request was rejected by the backend API rules
        const payload = result.payload;

        if (payload?.errors && Array.isArray(payload.errors)) {
          // Handle array validation conflicts (e.g. "You have already registered...")
          payload.errors.forEach((errObj) => {
            toast.error(errObj.error || "Validation error occurred.", { duration: 6000 });
          });
        } else if (payload?.upgrade) {
          // The Free plan's 2-contact limit (account/plans.py): offer Pro.
          toast.error(
            (t) => (
              <span>
                {payload.error}{" "}
                <a href="/pro" onClick={() => toast.dismiss(t.id)} style={{ fontWeight: 700, textDecoration: "underline" }}>
                  Unlock Pro
                </a>
              </span>
            ),
            { duration: 8000 },
          );
        } else if (payload?.error) {
          // Handle standalone server messages (e.g. subscription limits)
          toast.error(payload.error, { duration: 5000 });
        } else {
          toast.error("Failed to save contact. Please check your data.", { duration: 5000 });
        }
      }
    } catch (err) {
      // Falls back here if network connectivity drops entirely
      toast.error("A network connectivity error occurred. Please try again.", { duration: 5000 });
    }
  };


  return (
    <form onSubmit={handleSubmit}>
      <div
        style={{
          background: "var(--hoh-bg-ffffff)",
          borderRadius: "22px",
          padding: "24px",
          boxShadow: "0 4px 24px rgba(44,95,212,0.08)",
          border: "1px solid var(--hoh-line-dde3f5)",
        }}
      >
        {/* ── Personal Info ─────────────────────────────── */}
        <SectionLabel color="#2C5FD4" label="Personal Info" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <InputField
            label="First Name" name="first_name" type="text" placeholder="Ama"
            value={formData.first_name} onChange={formChange} required
            error={errors.first_name}
            icon={<svg style={{ width: "16px", height: "16px" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>}
          />
          <InputField
            label="Last Name" name="last_name" type="text" placeholder="Henewaa"
            value={formData.last_name} onChange={formChange} required
            error={errors.last_name}
            icon={<svg style={{ width: "16px", height: "16px" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>}
          />
        </div>

        {/* ── Contact Details ───────────────────────────── */}
        <SectionLabel color="#5B3FE8" label="Contact Details" />
        <div style={{ display: "flex", flexDirection: "column", gap: "14px", marginBottom: "24px" }}>
          <InputField
            label="Email Address (Optional)" name="email_address" type="email" placeholder="amahenewaa@example.com"
            value={formData.email_address} onChange={formChange}
            icon={<svg style={{ width: "16px", height: "16px" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>}
          />

          {/* Phone row */}
          <div>
            <label style={{ display: "block", color: "var(--hoh-text-0f1b3e)", fontSize: "13px", fontWeight: 600, marginBottom: "6px" }}>
              Phone Number
            </label>
            <div style={{ display: "flex", gap: "10px" }}>
              {/* Country selector */}
              <CountryDropdown
                height={48}
                selected={selectedCountry}
                onChange={(c) => {
                  setSelectedCountry(c);
                  setFormData((f) => ({
                    ...f,
                    phone_number: sanitizePhoneInput(f.phone_number, c.code),
                  }));
                }}
              />

              {/* Number input */}
              <input
                name="phone_number"
                type="tel"
                placeholder="241123456"
                value={formData.phone_number} onChange={(e) =>
                  setFormData({
                    ...formData,
                    phone_number: sanitizePhoneInput(e.target.value, selectedCountry.code),
                  })
                }
                required
                style={{
                  flex: 1, padding: "13px 14px", borderRadius: "14px",
                  border: `1px solid ${errors.phone_number ? "#f87171" : "var(--hoh-line-dde3f5)"}`,
                  background: "var(--hoh-bg-ffffff)", color: "var(--hoh-text-0f1b3e)", fontSize: "14px",
                  fontWeight: 500, outline: "none",
                }}
                onFocus={(e) => (e.target.style.borderColor = "#2C5FD4")}
                onBlur={(e) => (e.target.style.borderColor = errors.phone_number ? "#f87171" : "var(--hoh-line-dde3f5)")}
              />
            </div>
            {errors.phone_number ? (
              <p style={{ color: "#ef4444", fontSize: "11.5px", marginTop: "4px" }}>
                {errors.phone_number}
              </p>
            ) : (
              <p style={{ color: "var(--hoh-text-8b94b2)", fontSize: "12px", marginTop: "6px" }}>
                Enter the number without the leading 0.
              </p>
            )}
          </div>

          <InputField
            label="Relationship (Who are you to them?)" name="relation" type="text" placeholder="e.g. Father, Sister, Friend"
            value={formData.relation} onChange={formChange} required
            error={errors.relation}
            icon={<svg style={{ width: "16px", height: "16px" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>}
          />
        </div>

        {/* ── Notify For ────────────────────────────────── */}
        <SectionLabel color="#E07A1A" label="Notify For" />
        <p style={{ color: "var(--hoh-text-8b94b2)", fontSize: "12.5px", marginBottom: "12px", lineHeight: 1.5 }}>
          Select the situations this contact should be alerted for.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "28px" }}>
          {situations.map((s) => {
            const sel = selectedSituations.includes(s);
            const col = situationColors[s];
            return (
              <button
                key={s} type="button" onClick={() => toggleSituation(s)}
                style={{
                  padding: "8px 14px", borderRadius: "20px",
                  background: sel ? `${col}15` : "var(--hoh-bg-f0f4ff)",
                  border: `${sel ? 1.8 : 1}px solid ${sel ? col : "var(--hoh-line-dde3f5)"}`,
                  color: sel ? col : "var(--hoh-text-8b94b2)",
                  fontSize: "13px", fontWeight: sel ? 700 : 500,
                  cursor: "pointer", display: "flex", alignItems: "center", gap: "5px",
                  transition: "all 0.2s ease",
                  boxShadow: sel ? `0 4px 12px ${col}33` : "none",
                }}
              >
                {sel ? (
                  <svg style={{ width: "13px", height: "13px" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                ) : (
                  <svg style={{ width: "13px", height: "13px" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <circle cx="12" cy="12" r="9" />
                  </svg>
                )}
                {s}
              </button>
            );
          })}
        </div>

        {/* ── Actions ───────────────────────────────────── */}
        <div style={{ display: "flex", gap: "12px" }}>
          <button
            type="button"
            onClick={() => {
              setFormData({ first_name: "", last_name: "", email_address: "", phone_number: "", relation: "" });
              setSelectedSituations([]);
            }}
            style={{
              flex: 1, padding: "14px", borderRadius: "16px",
              background: "var(--hoh-bg-f0f4ff)", color: "var(--hoh-text-8b94b2)",
              fontWeight: 600, fontSize: "14.5px",
              border: "1px solid var(--hoh-line-dde3f5)", cursor: "pointer",
            }}
          >
            Clear
          </button>
          <button
            type="submit"
            disabled={!isValid}
            style={{
              flex: 2, padding: "14px", borderRadius: "16px",
              background: isValid
                ? "linear-gradient(135deg, #2C5FD4, #5B3FE8)"
                : "var(--hoh-bg-dde3f5)",
              color: isValid ? "#fff" : "var(--hoh-text-8b94b2)",
              fontWeight: 700, fontSize: "14.5px",
              boxShadow: isValid ? "0 8px 24px rgba(91,63,232,0.35)" : "none",
              border: "none", cursor: isValid ? "pointer" : "not-allowed",
              display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
              transition: "all 0.2s ease",
            }}
          >
            <svg style={{ width: "17px", height: "17px" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
            Save Contact
          </button>
        </div>
      </div>
    </form>
  );
}
