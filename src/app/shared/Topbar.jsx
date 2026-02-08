"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import bell from "../../../public/assets/bell.svg";
import pfp from "../../../public/assets/pfp.svg";
import logo from "../../../public/assets/logo.svg";
import home from "../../../public/assets/home.svg";
import logout from "../../../public/assets/logout.svg";
import Menu from "../components/Menu";
import Search from "../components/Search";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import useAutoSignOut from "../components/useAutoSignOut";
// import { clearUser } from "../store/slice/userSlice";   // if you have this action

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const dispatch = useDispatch();

  // Get user directly from Redux
const user = useSelector((state) => state.auth.user);
  // Extract useful fields with fallbacks
  const fullName = user.fullname || "User";
  const email = user.email || "";
  const companyName = user.companyName || "Company";

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const greeting = `${getGreeting()}, ${fullName}!`;

  const handleLogout = () => {
    // Clear Redux state (add your logout action if not already present)
    // dispatch(logout());   // or dispatch(clearUser());

    // Clear token if stored in localStorage (optional)
    localStorage.removeItem("authToken");

    router.push("/");
  };

  // Auto sign-out after inactivity
  useAutoSignOut(handleLogout, 650000); // ~10.8 minutes

  const toggleSubMenu = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className="w-full shadow-md max-h-20">
      <div
        className={`bg-white text-black flex items-center justify-between py-2 w-full px-2 lg:px-9 ${
          isOpen ? "overflow-hidden" : ""
        }`}
      >
        {/* Left side - Search */}
        <div className={`flex items-center w-full ${isOpen ? "hidden" : "flex"}`}>
          <div className="relative w-full flex items-center">
            <Search />
          </div>
        </div>

        {/* Right side - Notifications + Profile */}
        <div
          className={`flex justify-end items-center gap-6 w-full ${
            isOpen ? "hidden" : "flex"
          }`}
        >
          <div className="hidden lg:block">
            <Image alt="Notifications" src={bell} width={24} height={24} />
          </div>

          {/* User profile section */}
          <div className="items-center hidden lg:flex border-l border-gray-300 pl-6">
            {/* Profile picture */}
            <div className="relative w-10 h-10 rounded-full overflow-hidden">
              <Image alt="Profile" src={pfp} layout="fill" objectFit="cover" />
            </div>

            {/* User name & greeting */}
            <div className="ml-3">
              <p className="font-medium text-gray-800">{fullName}</p>
              <p className="text-sm text-gray-500">{greeting}</p>
            </div>
          </div>
        </div>

        {/* Mobile menu toggle */}
        <div className="block lg:hidden">
          <button onClick={toggleSubMenu}>
            <svg
              className="h-6 w-6 text-gray-600 cursor-pointer"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              {isOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16m-7 6h7"
                />
              )}
            </svg>
          </button>

          {/* Mobile menu */}
          <div
            className={`fixed inset-0 z-50 bg-gradient-to-b from-primary via-secondary to-tertiary transform transition-transform duration-300 lg:hidden ${
              isOpen ? "translate-x-0" : "-translate-x-full"
            }`}
          >
            <div className="flex flex-col h-full">
              <div className="flex justify-center my-8">
                <Image alt="Logo" src={logo} width={140} height={60} />
              </div>

              <div className="px-4">
                <Link href="/pbr/home2" onClick={() => setIsOpen(false)}>
                  <div className="flex items-center gap-3 py-4 px-5 rounded-xl hover:bg-white/10 text-white">
                    <Image alt="Home" src={home} width={24} height={24} />
                    <span className="text-lg font-semibold">Homepage</span>
                  </div>
                </Link>
              </div>

              <div className="flex-1 px-4 overflow-y-auto custom-scrollbar">
                <Menu />
              </div>

              <div className="p-4 mt-auto">
                <div
                  className="flex items-center gap-3 py-4 px-5 rounded-xl hover:bg-white/10 text-white cursor-pointer"
                  onClick={handleLogout}
                >
                  <Image alt="Logout" src={logout} width={24} height={24} />
                  <span className="text-lg font-semibold opacity-80">Logout</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;