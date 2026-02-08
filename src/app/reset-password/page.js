"use client";
// import React from "react";
// import { useState, useEffect } from "react";
import google from "../../../public/assets/google.png";
import mi from "../../../public/assets/mi.png";
import logo from "../../../public/assets/logo.png";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { CognitoUser, AuthenticationDetails } from "amazon-cognito-identity-js";
import UserPool from "../UserPool";
import { useDispatch } from "react-redux";
import { setUser } from "../store/slice/userSlice";
import Cookies from "js-cookie";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { signOut } from "@aws-amplify/auth";
import ForgotPasswordModal from "../components/FPcomponent"; // Import the Forgot Password Modal
import awsconfig from '../aws-exports';
import { Amplify } from "aws-amplify";

Amplify.configure(awsconfig);

const CustomAlert = ({ message, type }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (message) {
      setIsVisible(true);
      const timeoutId = setTimeout(() => {
        setIsVisible(false);
      }, 3000);

      return () => clearTimeout(timeoutId);
    }
  }, [message]);

  const alertClass = type === "success" ? "text-primary text-xl" : "text-red-500";

  return (
    <div
      className={`p-3 ${alertClass} ${isVisible ? "slide-in border bg-white mt-5 " : "slide-out"}`}
    >
      {message}
    </div>
  );
};

export default function Home() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const dispatch = useDispatch();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [signInText, setSignInText] = useState("Sign in");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false); // State for the Forgot Password Modal

  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState("");

  const showAlert = (message, type) => {
    setAlertMessage(message);
    setAlertType(type);
    setTimeout(() => {
      setAlertMessage("");
      setAlertType("");
    }, 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setSignInText("Signing in...");

    const user = new CognitoUser({
      Username: email,
      Pool: UserPool,
    });

    const authDetails = new AuthenticationDetails({
      Username: email,
      Password: password,
    });

    user.authenticateUser(authDetails, {
      onSuccess: async (data) => {
        setIsLoading(false);
        setSignInText("Sign in");
        dispatch(setUser(user.getSignInUserSession()));
        const userSession = user.getSignInUserSession();
        const idToken = userSession.getIdToken().getJwtToken();
        const accessToken = userSession.getAccessToken().getJwtToken();
        const company = data.idToken.payload["custom:ATC2"];

        const companyName = data.idToken.payload["custom:company"];
        Cookies.set("userData1", JSON.stringify(company), { expires: 1 });
        Cookies.set("userData2", JSON.stringify(companyName), { expires: 1 });
        Cookies.set("auth_token", idToken, { expires: 1 });
        showAlert("Signed in successfully!", "success");
        await user.signOut({ global: true });
        router.push("/pbr/home2");
      },
      onFailure: (err) => {
        setError(err.message || "An error occurred");
        showAlert("Sign in failed. Please check your credentials.", "error");
        setIsLoading(false);
        setSignInText("Sign in");
      },
      newPasswordRequired: (data) => {
        setIsLoading(false);
        showAlert("Sign in failed. New password required.", "error");
        setSignInText("Sign in");
      },
    });
  };

  return (
    <main className="flex h-[100vh] flex-col items-center  bg-white font-custom2">
      <CustomAlert message={alertMessage} type={alertType} />
      <ForgotPasswordModal open={showForgotPasswordModal} onClose={() => setShowForgotPasswordModal(false)} /> {/* Forgot Password Modal */}
      <div className="w-full flex flex-row">
        <div className="items-start justify-start hidden bg-bgImage bg-contain bg-no-repeat bg-center lg:flex flex-col gap-5 w-[50%] px-20 p-9">
          <div className="mb-9">
            <Image alt="alt" src={logo} />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold">VERSUS&#8482;</h1>
          </div>
          <div>
            <p className="text-md text-gray-600">
              Access user-friendly analysis and visualization of anonymized
              <br /> dispensing data collected from the retail pharmacies.
            </p>
          </div>
        </div>
        <div className="md:p-[5rem] flex flex-col justify-center items-center px-2 w-full lg:w-auto">
          <div className="flex flex-col md:gap-5 my-10 justify-center ">
            <div className="mb-9 md:hidden">
              <Image alt="alt" src={logo} />
            </div>
            <div className="flex flex-col gap-5 my-5">
              <h1 className="text-3xl md:text-5xl font-extrabold">
                Welcome To VERSUS&#8482;
              </h1>
              <p className="text-md md:text-lg font-extrabold">Click the Button below to Reset your account Password</p>
            </div>
            <div>
                        <button
                          type="button"
                          className="bg-primary py-3 text-white px-3 rounded-md"
                          onClick={() => setShowForgotPasswordModal(true)}
                        >
                          Reset Password
                        </button>
                      </div>
          </div>
        </div>
      </div>
    </main>
  );
}
