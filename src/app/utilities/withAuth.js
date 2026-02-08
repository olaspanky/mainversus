"use client";

import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import Loading from "../components/Loading3";

const withAuth = (WrappedComponent) => {
  const AuthComponent = (props) => {
    const router = useRouter();
    const { isAuthenticated, user, loading } = useSelector((state) => state.auth);

    useEffect(() => {
      if (!loading && !isAuthenticated) {
        router.replace('/');
      }
    }, [isAuthenticated, loading, router]);

    if (loading || !isAuthenticated || !user) {
      return (
        <div className="flex justify-center items-center w-full h-screen">
          <Loading />
        </div>
      );
    }

    return <WrappedComponent {...props} />;
  };

  AuthComponent.displayName = `withAuth(${WrappedComponent.displayName || WrappedComponent.name || 'Component'})`;

  return AuthComponent;
};

export default withAuth;