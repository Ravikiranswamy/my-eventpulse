import { useState, useEffect } from 'react';
import { ViewType, Event, Registration, User } from './types';
import { INITIAL_EVENTS } from './initialData';
import Header from './components/Header';
import Footer from './components/Footer';
import LandingView from './components/LandingView';
import BrowseView from './components/BrowseView';
import CreateEventView from './components/CreateEventView';
import UserDashboardView from './components/UserDashboardView';
import AdminDashboardView from './components/AdminDashboardView';
import FirebaseTroubleshootingGuide from './components/FirebaseTroubleshootingGuide';
import AuthModal from './components/AuthModal';
import firebaseConfig from '../firebase-applet-config.json';
import { Sparkles, LogIn, Disc } from 'lucide-react';

// Import Firebase configs
import { auth, db, handleFirestoreError, OperationType, googleProvider } from './firebase';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { collection, onSnapshot, query, where, doc, setDoc, updateDoc, deleteDoc, getDocs } from 'firebase/firestore';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewType>('landing');
  const [events, setEvents] = useState<Event[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [firestoreError, setFirestoreError] = useState<string | null>(null);
  const [showConfigGuide, setShowConfigGuide] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // New Strategy Status: Local storage fallback for network request bypass
  const [isLocalFallbackMode, setIsLocalFallbackMode] = useState<boolean>(() => {
    return localStorage.getItem('eventpulse_use_local_fallback') === 'true';
  });

  // Local Storage loaders and savers
  const getOfflineEvents = (): Event[] => {
    const raw = localStorage.getItem('eventpulse_local_events');
    if (!raw) {
      localStorage.setItem('eventpulse_local_events', JSON.stringify(INITIAL_EVENTS));
      return INITIAL_EVENTS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_EVENTS;
    }
  };

  const saveOfflineEvents = (updated: Event[]) => {
    localStorage.setItem('eventpulse_local_events', JSON.stringify(updated));
    setEvents(updated);
  };

  const getOfflineRegistrations = (): Registration[] => {
    const raw = localStorage.getItem('eventpulse_local_registrations');
    if (!raw) {
      return [];
    }
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  };

  const saveOfflineRegistrations = (updated: Registration[]) => {
    localStorage.setItem('eventpulse_local_registrations', JSON.stringify(updated));
    setRegistrations(updated);
  };

  const handleToggleLocalFallbackMode = (enabled: boolean) => {
    setIsLocalFallbackMode(enabled);
    localStorage.setItem('eventpulse_use_local_fallback', enabled ? 'true' : 'false');
    
    if (enabled) {
      setSuccessToast("Activated offline database strategy! Firebase network dependencies bypassed.");
      setTimeout(() => setSuccessToast(null), 3000);
      
      // Seed fallback storage on transition
      const currentEvents = getOfflineEvents();
      setEvents(currentEvents);

      // Force simulated user if currently logged out
      const stored = localStorage.getItem('eventpulse_local_user');
      if (stored) {
        setUser(JSON.parse(stored));
      } else {
        const defaultLocalUser = {
          name: 'Jane Sandbox Duo',
          email: 'designer-sandbox@eventpulse.test',
          isPremium: true,
          avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&auto=format&fit=crop&q=80',
          uid: 'designer-sandbox'
        };
        localStorage.setItem('eventpulse_local_user', JSON.stringify(defaultLocalUser));
        setUser(defaultLocalUser);
      }
    } else {
      localStorage.removeItem('eventpulse_local_user');
      setUser(null);
      setSuccessToast("Switched back to Live Cloud Database mode.");
      setTimeout(() => setSuccessToast(null), 3000);
    }
  };

  // 1. Listen to Firebase Client Authentication State changes / Local Session states
  useEffect(() => {
    if (isLocalFallbackMode) {
      const stored = localStorage.getItem('eventpulse_local_user');
      if (stored) {
        try {
          setUser(JSON.parse(stored));
        } catch {
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setIsAuthLoading(false);
      return;
    }

    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Event Member',
          email: firebaseUser.email || '',
          isPremium: true,
          avatar: firebaseUser.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
          uid: firebaseUser.uid
        });
      } else {
        setUser(null);
      }
      setIsAuthLoading(false);
    }, (error) => {
      console.error('Auth state error: ', error);
      setIsAuthLoading(false);
    });

    return () => unsubscribeAuth();
  }, [isLocalFallbackMode]);

  // 2. Real-time Subscription to live Firestore public event collection or local mock state
  useEffect(() => {
    if (isLocalFallbackMode) {
      setEvents(getOfflineEvents());
      return;
    }

    const unsubscribeEvents = onSnapshot(
      collection(db, 'events'),
      (snapshot) => {
        const loadedEvents: Event[] = [];
        snapshot.forEach((docRef) => {
          loadedEvents.push({ ...docRef.data() } as Event);
        });
        
        // If empty, fall back to INITIAL_EVENTS, otherwise set the live ones
        if (loadedEvents.length === 0) {
          setEvents(INITIAL_EVENTS);
        } else {
          setEvents(loadedEvents);
        }
        setFirestoreError(null);
      },
      (error) => {
        console.error('Events database snapshot error: ', error);
        setFirestoreError(error.message || String(error));
        // Instead of immediate annoying dialog popup on load, we fall back gracefully
        setEvents(INITIAL_EVENTS);
      }
    );

    return () => unsubscribeEvents();
  }, [isLocalFallbackMode]);

  // 3. Secure live user registration tracking / offline state
  useEffect(() => {
    if (isLocalFallbackMode) {
      if (user) {
        const allRegs = getOfflineRegistrations();
        const userRegs = allRegs.filter(r => r.userId === user.uid);
        setRegistrations(userRegs);
      } else {
        setRegistrations([]);
      }
      return;
    }

    if (!user?.uid) {
      setRegistrations([]);
      return;
    }

    const qRegs = query(
      collection(db, 'registrations'),
      where('userId', '==', user.uid)
    );

    const unsubscribeRegs = onSnapshot(
      qRegs,
      (snapshot) => {
        const loadedRegs: Registration[] = [];
        snapshot.forEach((docRef) => {
          loadedRegs.push({ ...docRef.data() } as Registration);
        });
        setRegistrations(loadedRegs);
      },
      (error) => {
        console.error('Registration query subscription error: ', error);
      }
    );

    return () => unsubscribeRegs();
  }, [user?.uid, isLocalFallbackMode]);

  // 4. Automated Cloud seeding helper
  useEffect(() => {
    if (isLocalFallbackMode) return;

    if (user?.uid && events.length === 0) {
      const checkAndSeed = async () => {
        try {
          const snapshot = await getDocs(collection(db, 'events'));
          if (snapshot.empty) {
            console.log("No online events detected, seeding original catalog to live Firestore instance...");
            for (const item of INITIAL_EVENTS) {
              await setDoc(doc(db, 'events', item.id), {
                ...item,
                creatorId: user.uid
              });
            }
          }
        } catch (err) {
          console.error("Auto seeding failed:", err);
        }
      };
      checkAndSeed();
    }
  }, [user?.uid, events.length, isLocalFallbackMode]);

  // Auth Operations
  const handleGoogleSignIn = async () => {
    if (isLocalFallbackMode) {
      setShowAuthModal(true);
      return;
    }

    try {
      setAuthError(null);
      await signInWithPopup(auth, googleProvider);
      setSuccessToast("Welcome to EventPulse! Connected successfully via Google Auth.");
      setShowAuthModal(false);
      setTimeout(() => setSuccessToast(null), 4500);
    } catch (error: any) {
      console.error("Popup Authentication failed: ", error);
      setAuthError(error.message || String(error));
      setShowAuthModal(false);
      setShowConfigGuide(true);
    }
  };

  const handleAuthSuccess = (provider: string) => {
    setSuccessToast(`Welcome! Authenticated successfully via ${provider}.`);
    setShowAuthModal(false);
    setTimeout(() => setSuccessToast(null), 4500);
  };

  const handleSignOut = async () => {
    if (isLocalFallbackMode) {
      localStorage.removeItem('eventpulse_local_user');
      setUser(null);
      setSuccessToast("Disconnected from offline sandbox session.");
      setTimeout(() => setSuccessToast(null), 3050);
      setCurrentView('landing');
      return;
    }

    try {
      await signOut(auth);
      setSuccessToast("Disconnected from session.");
      setTimeout(() => setSuccessToast(null), 3050);
      setCurrentView('landing');
    } catch (error) {
      console.error("Sign out process error: ", error);
    }
  };

  // Add event callback
  const handleAddEvent = async (newEventData: Omit<Event, 'id'>) => {
    if (!user?.uid) {
      setShowAuthModal(true);
      return;
    }

    const newId = `e_${Date.now()}`;
    const newEventItem: Event = {
      ...newEventData,
      id: newId,
      creatorId: user.uid,
      image: newEventData.image || PRESET_BANNERS_MAPPING(newEventData.type)
    };

    if (isLocalFallbackMode) {
      const currentLocals = getOfflineEvents();
      saveOfflineEvents([newEventItem, ...currentLocals]);
      setSuccessToast(`"${newEventItem.name}" has been successfully published to Local Database!`);
      setTimeout(() => setSuccessToast(null), 4000);
      setCurrentView('browse');
      return;
    }

    try {
      await setDoc(doc(db, 'events', newId), newEventItem);
      setSuccessToast(`"${newEventItem.name}" has been successfully published!`);
      setTimeout(() => setSuccessToast(null), 4000);
      setCurrentView('browse');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `events/${newId}`);
    }
  };

  // Preset banner fallback URL mapping
  const PRESET_BANNERS_MAPPING = (type: string) => {
    switch (type) {
      case 'Tech & Business':
      case 'Conferences':
        return 'https://lh3.googleusercontent.com/aida-public/AB6AXuBCpAoMdVFsHG2VceQ4IDbO91OF1hmm59JWLtWE-gjGxo9QXEJ-Dqp2qT4Giys-ryMg5vRTgivAQSn4Ted6-_13vM6WVR6LLJqx6RB7os0qQp7_tuJYTTXQi_NKnZiO6J5Nr5p8Ycj0ezQoWBq_dt8VnN7F1JT0yjms2S5jdhm7XEQTYBEpnAwKShVCIwf0QmxN9uuuMZdAAcqHDmfqGXYyRQXuwBiYMIO5Hm2hTBXPVUGfZr4ujgpkpA0V-5-gi7AFPaHmiTjjY0M';
      case 'Entertainment':
      case 'Concerts':
        return 'https://lh3.googleusercontent.com/aida-public/AB6AXuB_RU7beB6esfy3sCKzq35Kp8Mxy2WY2axJgM74uc7_r9RbaDHiHTCYQO7Vzps2L49JPJyupWlsGv-6IrA5KRArMSMGACJdQuuyZ127zAOdYi6zyNcsbtKR19WEibIFVIHi2EWjUyckXBP_XTjjZF2t6j2i8eU3tbGe7Yahfe7GaXmVAEpKSIT5pUl7ITRm_ZhI75kKMHpImQUv9gt17gTk1180l9AhCRyeK_cvMuhsDhOUxfgDGESibN3yeYcdvulbH-0WAHdGuxQ';
      case 'Networking':
      case 'Corporate':
        return 'https://lh3.googleusercontent.com/aida-public/AB6AXuDZg0n2BQr1Z1dJ-4DwQ7tiuSx8ZriLl66zVN4da1SylPcdEQNu0cA1USFdFDrC4xhz5ptTHJg7GTGEtowjtf2ndtZm067XH9s5BTiriCCLX55e0OhfNdUy_xvlu5lgrT8AK1x-0tkBFQGZRy9wUTYuNVJ_5L_OJ__cHVyPzM8DERdd91RkwL87FUdWz1eCg-Kv2R5FBhPaS1rR52YE3jQCyQKzdPfNWgOGks387w2jeYk-t4H2AcP3d3ko_VNsyCGTPZD1qzUmel8';
      case 'Culture':
        return 'https://lh3.googleusercontent.com/aida-public/AB6AXuADBgElIyUjijbe23fjekbukhUpxySWFGpeTuvGDitK24RNAHdVCYZPxNwGT2UazL-xo61kqIOyrtEynlhb8kL7ydCW06d44xZ4ojI3C4uzHkBcbrKIh1WX6P6Qsy7fkf6gW2J64xB8edpXw9s_61Nwt9XyXIjj1_GMg0dXB8JWtYedghBuaLEriVt_K8mkQHCeQB_tmsDZX5OghvzXwhb58B7-7yaK6p60PRuRqO87Dxm9CNiY-J82X9xDlMsHKtj5iFAEPMThDZs';
      default:
        return 'https://lh3.googleusercontent.com/aida-public/AB6AXuDB24EVFOA44guzPXRVAL51Z4kKm-3wg8JKXlOMC2zbS1jEY78GSrceHjuWzZiRrsg0OR2rI5xZOBtroesTOfnSr_eLzSN-jTJd-WKZ01Cy75lmcs819UPkN35OZGkSFFUEObTwkNyvPrRY2R9LehVjvw7_iOjRsbaHqHZ6pu-E7ZcHJ8a40aFRV8-W1CvB1zy1Mw2bhM6afpXGM0ry8YvVeCjKlYkQKJOuNh1lzsgjEHfnwrU-TwfqCNCH6qq4-UQtFCl6gCZdsiE';
    }
  };

  // State Reactive RSVP Register Event
  const handleRegisterEvent = async (eventId: string) => {
    if (!user?.uid) {
      setShowAuthModal(true);
      return;
    }

    const currentRegs = isLocalFallbackMode ? getOfflineRegistrations() : registrations;

    // Prevent duplicate registrations
    if (currentRegs.some(r => r.eventId === eventId && r.status !== 'Cancelled')) return;

    // Increment registration count inside Events database
    const targetEvent = events.find(e => e.id === eventId);
    if (!targetEvent) return;

    const isFull = targetEvent.registeredCount >= targetEvent.maxCapacity;
    const finalStatus = isFull ? 'Waitlisted' : 'Confirmed';
    const newId = `r_${Date.now()}`;

    const newReg: Registration = {
      id: newId,
      eventId,
      status: finalStatus,
      date: new Date().toISOString(),
      userId: user.uid,
      userName: user.name,
      userEmail: user.email
    };

    if (isLocalFallbackMode) {
      // 1. Update event count locally
      const updatedEvents = events.map(e => {
        if (e.id === eventId) {
          return { ...e, registeredCount: e.registeredCount + 1 };
        }
        return e;
      });
      saveOfflineEvents(updatedEvents);

      // 2. Add registration locally
      const allRegs = getOfflineRegistrations();
      saveOfflineRegistrations([...allRegs, newReg]);

      setSuccessToast(`Success! You have registered as ${finalStatus} in offline sandbox.`);
      setTimeout(() => setSuccessToast(null), 4000);
      return;
    }

    try {
      // 1. Update event registered count
      const targetEventRef = doc(db, 'events', eventId);
      await updateDoc(targetEventRef, {
        registeredCount: targetEvent.registeredCount + 1
      });

      // 2. Add registration entry to Firestore
      await setDoc(doc(db, 'registrations', newId), newReg);
      setSuccessToast(`Success! You have registered as ${finalStatus}.`);
      setTimeout(() => setSuccessToast(null), 4000);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `registrations/${newId}`);
    }
  };

  // State Reactive Cancel Registration
  const handleCancelRegistration = async (eventId: string) => {
    if (!user?.uid) return;

    const parentEvent = events.find(e => e.id === eventId);
    if (!parentEvent) return;

    const currentRegs = isLocalFallbackMode ? getOfflineRegistrations() : registrations;
    const targetReg = currentRegs.find(r => r.eventId === eventId && r.userId === user.uid);
    if (!targetReg) return;

    if (isLocalFallbackMode) {
      // 1. Decrease registeredCount count locally
      const updatedEvents = events.map(e => {
        if (e.id === eventId) {
          return { ...e, registeredCount: Math.max(0, e.registeredCount - 1) };
        }
        return e;
      });
      saveOfflineEvents(updatedEvents);

      // 2. Delete registration entry locally
      const allRegs = getOfflineRegistrations();
      const nextRegs = allRegs.filter(r => r.id !== targetReg.id);
      saveOfflineRegistrations(nextRegs);

      setSuccessToast(`RSVP has been cancelled successfully.`);
      setTimeout(() => setSuccessToast(null), 3000);
      return;
    }

    try {
      // 1. Decrease registeredCount count in Events db
      const targetEventRef = doc(db, 'events', eventId);
      await updateDoc(targetEventRef, {
        registeredCount: Math.max(0, parentEvent.registeredCount - 1)
      });

      // 2. Delete registration entry
      await deleteDoc(doc(db, 'registrations', targetReg.id));
      setSuccessToast(`RSVP has been cancelled successfully.`);
      setTimeout(() => setSuccessToast(null), 3000);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `registrations/${targetReg.id}`);
    }
  };

  // Interactive 5 star ratings updates
  const handleUpdateRating = async (registrationId: string, rating: number) => {
    if (!user?.uid) return;

    if (isLocalFallbackMode) {
      const allRegs = getOfflineRegistrations();
      const updatedRegs = allRegs.map(r => {
        if (r.id === registrationId) {
          return { ...r, rating };
        }
        return r;
      });
      saveOfflineRegistrations(updatedRegs);
      return;
    }

    try {
      const regRef = doc(db, 'registrations', registrationId);
      await updateDoc(regRef, {
        rating
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `registrations/${registrationId}`);
    }
  };

  const handleSelectCategory = (category: string) => {
    setSelectedCategoryFilter(category);
  };

  const handleResetCategoryFilter = () => {
    setSelectedCategoryFilter(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-gray-900 overflow-x-hidden antialiased font-sans" id="applet-root">
      
      {/* Firebase manual onboarding diagnostic popup guide */}
      {showConfigGuide && (
        <FirebaseTroubleshootingGuide
          authError={authError}
          firestoreError={firestoreError}
          projectId={firebaseConfig.projectId || 'eventplus1-7925e'}
          onClose={() => setShowConfigGuide(false)}
        />
      )}

      {/* Stunning authentication selection modal (Google, Email/Pass, or Sandbox Bypass) */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={handleAuthSuccess}
        onGoogleSignIn={handleGoogleSignIn}
        googleError={authError}
        isLocalFallbackMode={isLocalFallbackMode}
        onToggleLocalFallbackMode={handleToggleLocalFallbackMode}
      />

      {/* Toast popup */}
      {successToast && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] bg-indigo-950 border border-indigo-900/40 text-white px-6 py-3.5 rounded-2xl shadow-2xl flex items-center gap-2 text-xs font-bold animate-fade-in-up">
          <Sparkles className="w-4 h-4 text-indigo-400 fill-indigo-400" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Dynamic Header top nav bar */}
      <Header 
        currentView={currentView}
        onNavigate={setCurrentView}
        user={user}
        onSignIn={() => setShowAuthModal(true)}
        onSignOut={handleSignOut}
      />

      {/* Network / Authorization Failures Smart Rescue Bar */}
      {!isLocalFallbackMode && (
        <div className="bg-amber-50/90 border-y border-amber-100 px-5 py-3.5 transition-all">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs">
            <div className="flex items-start gap-2.5 text-amber-900 leading-relaxed">
              <span className="text-lg select-none shrink-0">🛡️</span>
              <div>
                <p className="font-extrabold text-amber-950">Currently experiencing Network Blocks or Authorization Halts?</p>
                <p className="text-amber-800/90 mt-0.5">
                  Standard browser privacy extensions (AdBlockers, Shields) or missing Firebase console configurations can cause <code className="bg-amber-150/80 px-1.5 py-0.5 rounded text-[10px] font-sans font-bold">auth/network-request-failed</code>.
                </p>
              </div>
            </div>
            <button
              onClick={() => handleToggleLocalFallbackMode(true)}
              className="px-4.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold uppercase tracking-wider text-[11px] rounded-xl transition-all shadow-md shrink-0 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              Activate Zero-Config Offline Mode
            </button>
          </div>
        </div>
      )}

      {/* Content Canvas */}
      <div className="flex-grow w-full px-5 md:px-8 max-w-7xl mx-auto py-10">
        
        {/* Dynamic transition-views switcher router mapping */}
        <div className="transition-all duration-300 transform animate-fade-in">
          {currentView === 'landing' && (
            <LandingView 
              onNavigate={setCurrentView}
              onSelectCategory={handleSelectCategory}
            />
          )}

          {currentView === 'browse' && (
            <BrowseView 
              events={events}
              registrations={registrations}
              onRegisterEvent={handleRegisterEvent}
              onCancelRegistration={handleCancelRegistration}
              selectedCategoryFilter={selectedCategoryFilter}
              onResetCategoryFilter={handleResetCategoryFilter}
            />
          )}

          {currentView === 'create' && (
            <CreateEventView 
              onAddEvent={handleAddEvent}
              onNavigate={setCurrentView}
            />
          )}

          {currentView === 'user-dashboard' && (
            <UserDashboardView 
              user={user}
              events={events}
              registrations={registrations}
              onCancelRegistration={handleCancelRegistration}
              onUpdateRating={handleUpdateRating}
              onNavigate={setCurrentView}
              onSignIn={() => setShowAuthModal(true)}
            />
          )}

          {currentView === 'admin-dashboard' && (
            <AdminDashboardView 
              events={events}
              onNavigate={setCurrentView}
            />
          )}
        </div>

      </div>

      {/* Styled Platform Footer */}
      <Footer onNavigate={setCurrentView} />
    </div>
  );
}
