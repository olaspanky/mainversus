"use client";
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Cookies from 'js-cookie';
import { NavigationTracker } from '../utilities/navigationTracker';

export default function PageTracker() {
  const pathname = usePathname();

  useEffect(() => {
    // Get user email from cookies
    const userSessionCookie = Cookies.get('userSession1');
    let userEmail = null;

    if (userSessionCookie) {
      try {
        userEmail = JSON.parse(userSessionCookie);
      } catch (error) {
        console.error('Error parsing user session:', error);
      }
    }

    // Track the current page if user is logged in
    if (userEmail && pathname) {
      NavigationTracker.trackPage(pathname, userEmail);
    }
  }, [pathname]);

  return null; // This component doesn't render anything
}