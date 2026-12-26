import Navbar from "@/components/Navbars/IndexNavbar";
import Footer from "@/components/Footers/FooterAdmin";
import React from "react";

// The link sent by SMS and shared on social media (helpoohelp.com/pro):
// WhatsApp, Facebook, X and others show this title, text and the
// opengraph-image.jsx card. The apps never link here (store rules).
const description =
  "Safety Companion for you and the people who look out for you: start a journey with a duress PIN, " +
  "daily check-in, recordings and more trusted contacts. Pay with Mobile Money (MTN, Telecel, AirtelTigo) or card.";

export const metadata = {
  title: "Help OO Help Pro",
  description,
  openGraph: {
    title: "Help OO Help Pro — pay with Mobile Money",
    description,
    url: "https://helpoohelp.com/pro",
    siteName: "Help OO Help",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "Help OO Help Pro", description },
};

// Public (src/app/AuthGate.jsx): the apps open /pro?t=<signed link> for
// people who aren't signed in on the website, and Paystack returns them to
// /pro/done.
const layout = ({ children }) => {
  return (
    <>
      <Navbar />
      <div>{children}</div>
      <Footer />
    </>
  );
};

export default layout;
