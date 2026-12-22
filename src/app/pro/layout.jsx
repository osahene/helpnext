import Navbar from "@/components/Navbars/IndexNavbar";
import Footer from "@/components/Footers/FooterAdmin";
import React from "react";

export const metadata = { title: "Help OO Help Pro" };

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
