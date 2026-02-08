import Cookies from "js-cookie";

export const NavigationTracker = {
  // Store the current page in cookies
  trackPage: (path, userEmail) => {
    if (userEmail && path && path !== "/login" && path !== "/") {
      const navigationData = {
        lastVisitedPage: path,
        timestamp: new Date().toISOString(),
        userEmail: userEmail
      };
      
      // Store in cookies with 30 days expiration
      Cookies.set(`lastPage_${userEmail}`, JSON.stringify(navigationData), { 
        expires: 30,
        secure: true,
        sameSite: 'strict'
      });
      
      // Also store in localStorage as backup
      if (typeof window !== 'undefined') {
        localStorage.setItem(`lastPage_${userEmail}`, JSON.stringify(navigationData));
      }
    }
  },

  // Get the last visited page for a user
  getLastPage: (userEmail) => {
    if (!userEmail) return null;
    
    try {
      // Try cookies first
      const cookieData = Cookies.get(`lastPage_${userEmail}`);
      if (cookieData) {
        return JSON.parse(cookieData);
      }
      
      // Fallback to localStorage
      if (typeof window !== 'undefined') {
        const localData = localStorage.getItem(`lastPage_${userEmail}`);
        if (localData) {
          return JSON.parse(localData);
        }
      }
    } catch (error) {
      console.error('Error retrieving last page:', error);
    }
    
    return null;
  },

  // Clear navigation data for a user
  clearNavigationData: (userEmail) => {
    if (userEmail) {
      Cookies.remove(`lastPage_${userEmail}`);
      if (typeof window !== 'undefined') {
        localStorage.removeItem(`lastPage_${userEmail}`);
      }
    }
  },

  // Get default redirect path based on user role/company
  getDefaultPath: (userSession) => {
    // You can customize this based on user roles, company, etc.
    return "/pbr/home2";
  }
};