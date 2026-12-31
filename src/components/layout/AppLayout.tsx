import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import {
  OPEN_PROFILE_EVENT,
  useUserProfile,
} from '../../hooks/useUserProfile';
import { Header } from './Header';
import { OnboardingModal } from './OnboardingModal';
import { Sidebar } from './Sidebar';

export function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { profile } = useUserProfile();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isFirstLaunchModal, setIsFirstLaunchModal] = useState(false);
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    if (!profile.onboardingCompleted) {
      const timer = window.setTimeout(() => {
        setIsFirstLaunchModal(true);
        setIsProfileOpen(true);
      }, 120);
      return () => window.clearTimeout(timer);
    }
  }, [profile.onboardingCompleted]);

  useEffect(() => {
    const handleOpenProfile = () => {
      setIsFirstLaunchModal(false);
      setIsProfileOpen(true);
    };
    window.addEventListener(OPEN_PROFILE_EVENT, handleOpenProfile);
    return () =>
      window.removeEventListener(OPEN_PROFILE_EVENT, handleOpenProfile);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header
        onOpenSidebar={() => setIsSidebarOpen(true)}
        onOpenProfile={() => {
          setIsFirstLaunchModal(false);
          setIsProfileOpen(true);
        }}
      />
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <main className="flex-1">
        <div
          key={location.pathname}
          className="animate-page-enter mx-auto w-full max-w-5xl px-4 py-8 sm:px-8 sm:py-12"
        >
          <Outlet />
        </div>
      </main>

      <OnboardingModal
        isOpen={isProfileOpen}
        isFirstLaunch={isFirstLaunchModal}
        onClose={() => {
          setIsProfileOpen(false);
          setIsFirstLaunchModal(false);
        }}
      />
    </div>
  );
}
