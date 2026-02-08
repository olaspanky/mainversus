// src/components/AuthInitializer.jsx
"use client";

import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { restoreSession } from "../store/slice/authSlice";


export default function AuthInitializer({ children }) {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  return <>{children}</>;
}