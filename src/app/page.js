"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { Amplify } from "aws-amplify";
import logo from "../../public/assets/logo.png";
import awsconfig from "./aws-exports";
import { loginUser } from "./store/slice/authSlice"; // make sure path is correct

// Keep this if you're using Amplify elsewhere
Amplify.configure(awsconfig);

const CustomAlert = ({ message, type }) => {
  const [isVisible, setIsVisible] = useState(false);

  React.useEffect(() => {
    if (message) {
      setIsVisible(true);
      const timeoutId = setTimeout(() => setIsVisible(false), 4000);
      return () => clearTimeout(timeoutId);
    }
  }, [message]);

  if (!message) return null;

  const alertClass =
    type === "success"
      ? "text-green-600 bg-green-50 border-green-200"
      : "text-red-600 bg-red-50 border-red-200";

  return (
    <div
      className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 p-4 rounded-md border ${alertClass} ${
        isVisible ? "animate-slide-in" : "animate-slide-out"
      }`}
    >
      {message}
    </div>
  );
};

export default function Login() {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState("");

  const showAlert = (message, type = "error") => {
    setAlertMessage(message);
    setAlertType(type);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      showAlert("Please enter your email", "error");
      return;
    }

    if (!password.trim()) {
      showAlert("Please enter your password", "error");
      return;
    }

    try {
      const resultAction = await dispatch(
        loginUser({ email, password })
      ).unwrap();

      showAlert("Signed in successfully!", "success");

      // Small delay to let user see success message
      setTimeout(() => {
        router.push("/pbr/home2");
      }, 1200);
    } catch (err) {
      // err here is the value from rejectWithValue
      const errorMsg = err || error || "Login failed — please check your credentials";
      showAlert(errorMsg, "error");
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center bg-white font-custom2">
      <CustomAlert message={alertMessage} type={alertType} />

      <div className="w-full flex flex-row min-h-screen">
        {/* Left branding section */}
        <div className="hidden lg:flex lg:w-[50%] bg-bgImage bg-contain bg-no-repeat bg-center flex-col gap-5 px-20 py-9">
          <div className="mb-9 w-[30%]">
            <Image alt="logo" src={logo} />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold">VERSUS™</h1>
          </div>
          <div>
            <p className="text-md text-gray-600">
              Access user-friendly analysis and visualization of anonymized
              <br /> dispensing data collected from the retail pharmacies.
            </p>
          </div>
        </div>

        {/* Right form section */}
        <div className="flex-1 flex items-center justify-center px-6 md:px-20 py-10">
          <div className="w-full max-w-lg flex flex-col gap-6">
            <div className="mb-6 md:hidden">
              <Image alt="logo" src={logo} />
            </div>

            <h1 className="text-4xl md:text-5xl font-extrabold">
              Welcome To VERSUS™
            </h1>

            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              <div className="flex flex-col">
                <label htmlFor="email" className="text-gray-700 font-semibold mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value.trim())}
                  required
                  autoComplete="email"
                  className="border border-gray-300 rounded-md py-3 px-4 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="flex flex-col">
                <label htmlFor="password" className="text-gray-700 font-semibold mb-1">
                  Password
                </label>
                <div className="flex border border-gray-300 rounded-md overflow-hidden focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="flex-1 py-3 px-4 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="px-4 text-gray-600 hover:text-gray-800"
                  >
                    {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm mt-2">
                <label className="flex items-center">
                  <input type="checkbox" className="mr-2" />
                  Remember me
                </label>
                <button type="button" className="text-blue-600 hover:underline">
                  Forgotten Password
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`bg-primary text-white py-3 rounded-md font-semibold mt-4 transition-opacity ${
                  loading ? "opacity-60 cursor-not-allowed" : "hover:opacity-90"
                }`}
              >
                {loading ? "Signing in..." : "Sign in"}
              </button>

              <p className="text-center text-gray-600 mt-4">
                Don't have an account yet? <span className="text-blue-600">Contact us</span>
              </p>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}