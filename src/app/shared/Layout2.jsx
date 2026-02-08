"use client";

import React, { useState } from "react";
import { useSelector } from "react-redux";
import { usePathname } from "next/navigation";
import Sidebar from "./Sidebarapp";
import Topbar from "./Topbar";
import { Amplify } from "aws-amplify";
import awsconfig from "../aws-exports";
import "@aws-amplify/ui-react/styles.css";
import TawkMessengerReact from "@tawk.to/tawk-messenger-react";
import PageTracker from '../components/PageTracker';
import withAuth from "../utilities/withAuth";

Amplify.configure(awsconfig);

const Layout2 = ({ children }) => {
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Get user from Redux (from your authSlice)
  const user = useSelector((state) => state.auth?.user || {});

  // You can use user.email, user.fullname, etc. if needed in this layout
  // Example: const displayName = user.fullname || "User";

  return (
    <div className="max-w-[100vw] flex justify-center items-center font-custom">
      <div className="flex gap-0 h-auto w-full">
        {/* Sidebar - visible on large screens */}
        <div
          className={`z-40 hidden lg:block bg-white sticky top-0 ${
            isSidebarOpen ? "w-64" : "w-0 overflow-hidden"
          } transition-all duration-300 max-h-screen`}
        >
          <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
        </div>

        {/* Main content area */}
        <div className="bg-gray-100 flex flex-col text-sm w-full font-light h-full">
          {/* Topbar - sticky */}
          <div className="z-30 sticky top-0">
            <Topbar />
          </div>

          {/* Page content */}
          <div className="z-20 mt-2 px-3 lg:px-9 bg-[#f6f6f6] w-full h-auto custom-scrollbar overflow-auto">
            <TawkMessengerReact
              propertyId="66c47c33ea492f34bc08163c"
              widgetId="1i5noaafu"
            />
            <PageTracker />
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default withAuth(Layout2);