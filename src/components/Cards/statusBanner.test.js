import { describe, expect, it } from "vitest";
import { bannerGradient, deriveBannerState } from "./statusBanner";

const contacts = (...statuses) => statuses.map((status, i) => ({ id: i, status }));
const banner = (list, maxContacts = 5) =>
  deriveBannerState({ isAuthenticated: true, contacts: list, loadData: "succeeded", maxContacts });

describe("StatusBanner colour grading", () => {
  it("stays red until someone accepts, and is green when the circle is full", () => {
    expect(banner([]).readiness ?? 0).toBe(0);
    expect(banner(contacts("pending")).readiness).toBe(0);
    expect(bannerGradient(0)).toEqual(["rgb(61, 0, 0)", "rgb(107, 15, 15)"]);
    expect(banner(contacts(...Array(5).fill("approved"))).readiness).toBe(1);
    expect(bannerGradient(1)).toEqual(["rgb(0, 61, 31)", "rgb(15, 107, 58)"]);
  });

  it("moves from red towards green as contacts accept", () => {
    expect(banner(contacts("approved", "approved")).readiness).toBeCloseTo(0.4);
    const green = (c) => Number(c.match(/\d+/g)[1]);
    expect(green(bannerGradient(0.4)[1])).toBeGreaterThan(green(bannerGradient(0)[1]));
  });

  it("clamps out-of-range values", () => {
    expect(banner(contacts(...Array(7).fill("approved")), 5).readiness).toBe(1);
    expect(bannerGradient(-1)).toEqual(bannerGradient(0));
    expect(bannerGradient(3)).toEqual(bannerGradient(1));
  });
});
