import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { NavigationTracker } from '../utils/navigationTracker';

export const useNavigationTracking = (userEmail) => {
  const router = useRouter();

  useEffect(() => {
    if (!userEmail) return;

    const handleRouteChange = () => {
      const currentPath = window.location.pathname;
      NavigationTracker.trackPage(currentPath, userEmail);
    };

    // Track initial page load
    handleRouteChange();

    // Track route changes
    const handlePopState = () => {
      setTimeout(handleRouteChange, 100);
    };

    window.addEventListener('popstate', handlePopState);
    
    // For Next.js router events (if using app router)
    const handleRouteChangeComplete = (url) => {
      NavigationTracker.trackPage(url, userEmail);
    };

    // If using pages router, uncomment this:
    // router.events.on('routeChangeComplete', handleRouteChangeComplete);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      // router.events.off('routeChangeComplete', handleRouteChangeComplete);
    };
  }, [userEmail, router]);
};
