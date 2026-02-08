export const trackPageVisit = async (userId, page) => {
    try {
      await fetch('https://admin2-neon.vercel.app/api/users/track-visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, page }),
      });
    } catch (error) {
      //console.error('Error tracking page visit:', error);
    }
  };
  
  export const updatePageTime = async (userId, page, timeSpent) => {
    try {
      await fetch('https://admin2-neon.vercel.app/api/users/update-time', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, page, timeSpent }),
      });
    } catch (error) {
      //console.error('Error updating page time:', error);
    }
  };