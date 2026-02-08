// src/components/AnalyticsProvider.jsx
"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import {
  startSession,
  endSession,
  trackPageView,
  trackPageTime,
  setSessionId,
} from "../store/slice/analyticsSlice";
import { v4 as uuidv4 } from "uuid";

const getUserContext = (state) => {
  const user = state.auth?.user || {};
  return {
    userId: user._id || "anonymous",
    companyId: user.companyId || "unknown",
  };
};

export default function AnalyticsProvider({ children }) {
  const dispatch = useDispatch();
  const pathname = usePathname();
  const { sessionId } = useSelector((state) => state.analytics || {});
  const { token } = useSelector((state) => state.auth || {});

  const startTimeRef = useRef(Date.now());
  const prevPathRef = useRef(null);

  // Helper to log what is being sent
  const logAnalyticsRequest = (endpoint, payload) => {
    console.log(`[Analytics] → ${endpoint}`, {
      ...payload,
      timestamp: new Date().toISOString(),
      sessionId: sessionId || "no-session",
      tokenPresent: !!token,
    });
  };

  // Session management – start once when provider mounts
  useEffect(() => {
    let currentSessionId = sessionId;

    // Generate new session ID if none exists
    if (!currentSessionId) {
      currentSessionId = uuidv4();
      dispatch(setSessionId(currentSessionId));
    }

    const { userId, companyId } = getUserContext(useSelector((s) => s));

    // Only start session once
    if (!sessionId) {
      const payload = { sessionId: currentSessionId, userId, companyId };
      logAnalyticsRequest("POST /analytics/session/start", payload);
      dispatch(startSession(payload));
    }

    // Cleanup: end session when unmounting (tab close, navigation away, etc.)
    return () => {
      if (currentSessionId) {
        const payload = { sessionId: currentSessionId };
        logAnalyticsRequest("POST /analytics/session/end", payload);
        dispatch(endSession(payload));
      }
    };
    // Dependencies: only run on mount + when sessionId changes
  }, [dispatch, sessionId]);

  // Track page views + time spent
  useEffect(() => {
    if (!sessionId) return;

    const { userId, companyId } = getUserContext(useSelector((s) => s));

    // Track time spent on previous page (if we have one)
    if (prevPathRef.current) {
      const timeSpent = Math.round((Date.now() - startTimeRef.current) / 1000);
      const payload = {
        page: prevPathRef.current,
        timeSpent,
        userId,
        companyId,
      };
      logAnalyticsRequest("POST /analytics/page-time", payload);
      dispatch(trackPageTime(payload));
    }

    // Track current page view
    const viewPayload = {
      page: pathname,
      userId,
      companyId,
    };
    logAnalyticsRequest("POST /analytics/page-view", viewPayload);
    dispatch(trackPageView(viewPayload));

    // Update refs for next route change
    prevPathRef.current = pathname;
    startTimeRef.current = Date.now();

  }, [pathname, sessionId, dispatch]);

  return <>{children}</>;
}