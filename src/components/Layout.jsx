import React from "react";
import Navbar from "./Navbar";
import { Outlet } from "react-router-dom";

const Layout = () => {
  return (
    <div>
      <Navbar />
      {/* Outlet renders the page component matched by the route */}
      <div className="pt-16"> {/* padding to avoid navbar overlap */}
        <Outlet />
      </div>
    </div>
  );
};

export default Layout;
