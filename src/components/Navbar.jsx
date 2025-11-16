import React from "react";
import { useNavigate } from "react-router-dom";

const Navbar = () => {
  const navigate = useNavigate();

  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-[#030014] backdrop-blur-md shadow-md">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        
        {/* Logo / App Name */}
        <div
          className="text-white font-bold text-xl cursor-pointer"
          onClick={() => navigate("/")}
        >
          MovieVault
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
