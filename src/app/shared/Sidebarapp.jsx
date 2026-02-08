
import { usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import logo from "../../../public/assets/logo2.png";
import home from "../../../public/assets/home.svg";
import logout from "../../../public/assets/logout.svg";
import Menu from "../components/Menu";
import Cookies from "js-cookie";
import useAutoSignOut from "../components/useAutoSignOut";
import { useSelector } from "react-redux";

const Sidebar = ({ title, icon, subItems, signOut }) => {
  const [isOpen, setIsOpen] = useState(true); // State to manage collapse
  const currentRoute = usePathname();
  const router = useRouter();
  const currentUser = useSelector((state) => state.auth.user);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const handleLogout = () => {
    if (currentUser) {
      Cookies.remove("auth_token")
      router.push("/");
    } else {
      //console.log("No user to log out");
    }
  };

  useAutoSignOut(handleLogout, 650000); // 300000 ms = 5 minutes
  localStorage.setItem("isReloaded", true);

  return (
    <div
      className={`h-[100vh] max-h-[1080px] z-5  transition-width duration-300 ${
        isOpen ? "w-[270px]" : "w-[80px]"
      }`}
    >
      <div className="flex h-full flex-col shadow-xl bg-gradient-to-b from-[#177199] via-[#115573] to-[#01212F]">
        <div className="flex justify-center my-5">
          <div
                        onClick={toggleSidebar}

  className={`absolute top-[42vh] -right-[30px] z-1 p-[3px] py-9 bg-gray-100 transform -translate-y-1/2 flex justify-center items-center rounded-r-full rounded-l-none shadow-lg focus:outline-none transition-transform duration-300`}
  >
            <button
              className={`text-primary font-[48px] text-5xl focus:outline-none transition-transform duration-300 ${
                isOpen ? "rotate-180" : ""
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>
          </div>
        </div>

        <div className={`flex justify-center  items-center my-5 ${!isOpen && "hidden"}`}>
          <Image alt="Logo" src={logo} className="w-[50%]"/>
        </div>

        <div>
          <div className="relative transition mt-9">
            <Link href="/pbr/home2">
              <div
                className={`relative m-2 flex items-center gap-2 rounded-xl py-3 pl-5 text-sm text-white ${
                  currentRoute === "/pbr/home2" ? "bg-[#81B1D0]" : ""
                }`}
              >
                <Image alt="Home" src={home} />
                {isOpen && <h1 className="text-lg font-semibold">Homepage</h1>}
              </div>
            </Link>
          </div>
          {/* <div className="relative transition mt-2">
            <Link href="/pbr/overview">
              <div className={`relative m-2 flex items-center gap-2 rounded-xl py-3 pl-5 text-sm text-white ${currentRoute === "/pbr/overview" ? "bg-[#81B1D0]" : ""}`}>
                {isOpen && <h1 className="text-lg font-semibold">Overview</h1>}
              </div>
            </Link>
          </div> */}
        </div>

        {isOpen && (
          <div className="my-2 max-h-[80%] overflow-auto no-scrollbar custom-scrollbar">
            <Menu />
          </div>
        )}

        <div className="mt-auto mb-20">
          <div className="w-full border border-gray-200 opacity-5"></div>
          <div className="relative fixed m-2">
            <button
              className="flex items-center gap-2 rounded-xl py-3 pl-5 text-sm text-white"
              onClick={handleLogout}
            >
              <Image alt="Logout" src={logout} />
              {isOpen && (
                <h1 className="text-lg text-white opacity-50 font-semibold">
                  Logout
                </h1>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
