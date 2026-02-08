'use client';

import { useEffect, useState, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { trackPageVisit, updatePageTime } from '../libs/tracking';
import Cookies from 'js-cookie';

export default function PageTracker() {
  const router = useRouter();
  const pathname = usePathname(); // Get current route
  const [userId, setUserId] = useState(null);
  const startTime = useRef(null);
  const lastPathname = useRef(null); // Track previous pathname

  // Fetch user ID from cookies
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const user = Cookies.get("userSession1");
        setUserId(user);
      } catch (error) {
        //console.error('No authenticated user:', error);
      }
    };
    fetchUser();
  }, []);

  // Track page visits and time spent on route changes
  useEffect(() => {
    if (!userId) return;

    // Function to start tracking a new page visit
    const startTracking = (url) => {
      //console.log(`Tracking start for: ${url}`);
      startTime.current = Date.now();
      trackPageVisit(userId, url);
    };

    // Function to end tracking and calculate time spent
    const endTracking = (url) => {
      if (startTime.current) {
        const timeSpent = (Date.now() - startTime.current) / 1000;
        //console.log(`Tracking end for: ${url}, Time spent: ${timeSpent}s`);
        updatePageTime(userId, url, timeSpent);
      }
    };

    // Handle route change
    if (lastPathname.current !== pathname) {
      if (lastPathname.current) {
        // End tracking for the previous page
        endTracking(lastPathname.current);
      }
      // Start tracking for the new page
      startTracking(pathname);
      lastPathname.current = pathname;
    }

    // Handle page unload (tab close, refresh, etc.)
    const handleBeforeUnload = () => {
      if (startTime.current) {
        const timeSpent = (Date.now() - startTime.current) / 1000;
        //console.log(`Page unloaded: ${pathname}, Time spent: ${timeSpent}s`);
        updatePageTime(userId, pathname, timeSpent);
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    // Cleanup
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [pathname, userId]); // Re-run when pathname or userId changes

  return null;
}