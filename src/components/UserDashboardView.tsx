import { useState } from 'react';
import { User, Event, Registration, ViewType } from '../types';
import { 
  User as UserIcon, Calendar, CheckSquare, Bell, Settings, TrendingUp, Sparkles, Star, Plus, 
  Code, Brush, Utensils, Award, CircleAlert, Trash2, HeartHandshake, Eye, LogIn
} from 'lucide-react';

interface UserDashboardViewProps {
  user: User | null;
  events: Event[];
  registrations: Registration[];
  onCancelRegistration: (eventId: string) => void;
  onUpdateRating: (registrationId: string, rating: number) => void;
  onNavigate: (view: ViewType) => void;
  onSignIn?: () => void;
}

export default function UserDashboardView({
  user,
  events,
  registrations,
  onCancelRegistration,
  onUpdateRating,
  onNavigate,
  onSignIn
}: UserDashboardViewProps) {
  const [activeSidebarTab, setActiveSidebarTab] = useState<'profile' | 'events' | 'completed' | 'notifications' | 'settings'>('events');
  const [selectedCompletedEventId, setSelectedCompletedEventId] = useState<string | null>(null);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Helper: map icons visually to categories
  const getEventIcon = (type: string) => {
    switch (type) {
      case 'Tech & Business':
      case 'Conferences':
      case 'Corporate':
        return <Code className="w-5 h-5 text-indigo-600" />;
      case 'Entertainment':
      case 'Concerts':
        return <Utensils className="w-5 h-5 text-indigo-600" />;
      case 'Workshops':
      case 'Learning':
        return <Brush className="w-5 h-5 text-indigo-600" />;
      default:
        return <Calendar className="w-5 h-5 text-indigo-600" />;
    }
  };

  // Divide registrations into Upcoming vs Completed based on timing / status
  const userUpcomingRegs = registrations.filter(r => {
    const parentEvent = events.find(e => e.id === r.eventId);
    if (!parentEvent) return false;
    // Let's assume non-historic events are upcoming unless they have a past date or rating already
    const isPast = new Date(parentEvent.startDate) < new Date('2024-05-23T14:26:09Z');
    return r.status !== 'Cancelled' && !isPast && r.rating === undefined;
  });

  const userCompletedRegs = registrations.filter(r => {
    const parentEvent = events.find(e => e.id === r.eventId);
    if (!parentEvent) return false;
    const isPast = new Date(parentEvent.startDate) < new Date('2024-05-23T14:26:09Z');
    return r.status !== 'Cancelled' && (isPast || r.rating !== undefined);
  });

  const handleCancelClick = (eventId: string) => {
    onCancelRegistration(eventId);
    setFeedbackMsg("RSVP Cancelled successfully.");
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  const submitRating = (regId: string, value: number) => {
    onUpdateRating(regId, value);
    setFeedbackMsg("Thank you for your review!");
    setTimeout(() => setFeedbackMsg(null), 3500);
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto my-12 p-8 bg-white border border-indigo-50 rounded-[2.5rem] shadow-xl text-center flex flex-col items-center gap-6" id="dashboard-auth-fallback">
        <div className="w-16 h-16 bg-indigo-50/50 rounded-full flex items-center justify-center text-indigo-600 animate-pulse">
          <UserIcon className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-slate-900 mb-2">Access Your Creative Hub</h2>
          <p className="text-gray-500 text-sm leading-relaxed px-4">
            Connect using your Google account to track your registrations, review past events, and interact with organizers in real-time.
          </p>
        </div>
        <button
          onClick={onSignIn}
          className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm tracking-wide rounded-2xl active:scale-[0.98] transition-all focus:outline-none shadow-lg shadow-indigo-100"
        >
          <LogIn className="w-4 h-4" />
          Connect via Google Account
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row gap-8 min-h-[500px]">
      
      {/* Toast notifications */}
      {feedbackMsg && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-6 py-3 rounded-2xl shadow-xl flex items-center gap-2 text-xs border border-slate-700 animate-bounce">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* Profile Sidebar */}
      <aside className="w-full md:w-64 bg-slate-50 border border-gray-100 rounded-[2rem] p-6 flex flex-col justify-between gap-8 h-fit">
        <div>
          {/* User profile Summary */}
          <div className="flex items-center gap-3.5 px-1 mb-8">
            <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-indigo-400 shadow-sm relative">
              <img 
                src={user.avatar} 
                alt={user.name} 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover" 
              />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-sm">{user.name}</h3>
              <p className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-bold w-fit mt-0.5">Premium Member</p>
            </div>
          </div>

          {/* Navigation link stacks */}
          <nav className="flex flex-col gap-1.5">
            <button
              id="sidebar-profile"
              onClick={() => setActiveSidebarTab('profile')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold tracking-wide transition-all focus:outline-none ${
                activeSidebarTab === 'profile'
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/15'
                  : 'text-gray-500 hover:text-indigo-600 hover:bg-gray-100/50'
              }`}
            >
              <UserIcon className="w-4 h-4" />
              Profile details
            </button>

            <button
              id="sidebar-events"
              onClick={() => setActiveSidebarTab('events')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold tracking-wide transition-all focus:outline-none ${
                activeSidebarTab === 'events'
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/15'
                  : 'text-gray-500 hover:text-indigo-600 hover:bg-gray-100/50'
              }`}
            >
              <Calendar className="w-4 h-4" />
              My Events
            </button>

            <button
              id="sidebar-completed"
              onClick={() => setActiveSidebarTab('completed')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold tracking-wide transition-all focus:outline-none ${
                activeSidebarTab === 'completed'
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/15'
                  : 'text-gray-500 hover:text-indigo-600 hover:bg-gray-100/50'
              }`}
            >
              <CheckSquare className="w-4 h-4" />
              Completed History
            </button>

            <button
              id="sidebar-notifications"
              onClick={() => setActiveSidebarTab('notifications')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold tracking-wide transition-all focus:outline-none ${
                activeSidebarTab === 'notifications'
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/15'
                  : 'text-gray-500 hover:text-indigo-600 hover:bg-gray-100/50'
              }`}
            >
              <Bell className="w-4 h-4" />
              <span>Notifications</span>
              <span className="ml-auto bg-rose-600 text-white text-[9px] px-1.5 py-0.5 rounded-full font-extrabold animate-pulse">3</span>
            </button>

            <div className="h-px bg-gray-200/50 my-2" />

            <button
              id="sidebar-settings"
              onClick={() => setActiveSidebarTab('settings')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold tracking-wide transition-all focus:outline-none ${
                activeSidebarTab === 'settings'
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/15'
                  : 'text-gray-500 hover:text-indigo-600 hover:bg-gray-100/50'
              }`}
            >
              <Settings className="w-4 h-4" />
              Settings
            </button>
          </nav>
        </div>

        {/* Upgrade Now Card */}
        <div className="p-4 bg-indigo-50/70 border border-indigo-100 rounded-2xl">
          <p className="text-indigo-900 font-extrabold text-[11px] uppercase tracking-wide">Host your own event?</p>
          <p className="text-indigo-700 text-[10px] mt-1 text-left leading-normal">Get 20% off your premier venue booking. Expand target lists automatically.</p>
          <button 
            onClick={() => onNavigate('create')}
            className="w-full mt-3 py-2 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white rounded-xl text-[10px] font-bold transition-all shadow-sm focus:outline-none"
          >
            Upgrade Now
          </button>
        </div>
      </aside>

      {/* Main Panel Content */}
      <main className="flex-1 space-y-8">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Dashboard Overview</h1>
          <p className="text-xs text-gray-500 mt-0.5">Welcome back, {user.name.split(' ')[0]}. Here's a live look at your active coordinates and statuses.</p>
        </div>

        {/* Stats Bento Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white p-5 rounded-[1.5rem] border border-gray-100 shadow-sm flex flex-col justify-between hover:border-indigo-200 transition-all">
            <div className="flex justify-between items-start mb-3">
              <div className="p-2.5 bg-indigo-50/70 rounded-xl text-indigo-600">
                <CheckSquare className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold text-indigo-600 flex items-center gap-0.5 bg-indigo-50 px-2 py-0.5 rounded-full">
                <TrendingUp className="w-3 h-3 text-indigo-500" /> +2 this month
              </span>
            </div>
            <div>
              <p className="text-gray-400 text-[11px] font-bold uppercase tracking-wide">Registered Listings</p>
              <h2 className="text-3xl font-extrabold text-slate-900 mt-1">{registrations.filter(r => r.status !== 'Cancelled').length}</h2>
            </div>
          </div>

          <div className="bg-white p-5 rounded-[1.5rem] border border-gray-100 shadow-sm flex flex-col justify-between hover:border-indigo-200 transition-all">
            <div className="flex justify-between items-start mb-3">
              <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
                <Calendar className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">Next: Tomorrow</span>
            </div>
            <div>
              <p className="text-gray-400 text-[11px] font-bold uppercase tracking-wide">Upcoming Events</p>
              <h2 className="text-3xl font-extrabold text-slate-900 mt-1">{userUpcomingRegs.length}</h2>
            </div>
          </div>

          <div className="bg-white p-5 rounded-[1.5rem] border border-gray-100 shadow-sm flex flex-col justify-between hover:border-indigo-200 transition-all">
            <div className="flex justify-between items-start mb-3">
              <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
                <Award className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">Total Hours: 24</span>
            </div>
            <div>
              <p className="text-gray-400 text-[11px] font-bold uppercase tracking-wide">Completed Logs</p>
              <h2 className="text-3xl font-extrabold text-slate-900 mt-1">{userCompletedRegs.length}</h2>
            </div>
          </div>
        </section>

        {/* Tab-driven conditional segments */}
        {activeSidebarTab === 'profile' && (
          <section className="bg-white border border-gray-100 rounded-[2rem] p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 mb-4 uppercase tracking-wider">Account Specifications</h3>
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4 pb-3 border-b border-gray-50">
                <span className="text-gray-400">Full Name</span>
                <span className="font-bold text-slate-800">{user.name}</span>
              </div>
              <div className="grid grid-cols-2 gap-4 pb-3 border-b border-gray-50">
                <span className="text-gray-400">Email Address</span>
                <span className="font-bold text-indigo-600">{user.email}</span>
              </div>
              <div className="grid grid-cols-2 gap-4 pb-3 border-b border-gray-50">
                <span className="text-gray-400">Active Tier level</span>
                <span className="font-bold text-emerald-600 flex items-center gap-1">VIP Premium Active <Sparkles className="w-3.5 h-3.5 text-emerald-500 fill-emerald-300" /></span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <span className="text-gray-400">Billing Schedule</span>
                <span className="font-bold text-slate-700">Yearly Pro Renewal (Nov 2026)</span>
              </div>
            </div>
          </section>
        )}

        {activeSidebarTab === 'notifications' && (
          <section className="bg-white border border-gray-100 rounded-[2rem] p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 mb-2 uppercase tracking-wider">Platform Notifications</h3>
            <div className="space-y-3">
              <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl flex items-start gap-2.5">
                <CircleAlert className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <p className="text-xs text-slate-750">Your ticket registration for <strong>Tech Summit 2024</strong> is confirmed! Please download the admission pass before the date.</p>
              </div>
              <div className="p-3 bg-amber-50/50 border border-amber-100 rounded-xl flex items-start gap-2.5">
                <CircleAlert className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <p className="text-xs text-slate-750">You were waitlisted for <strong>Modern Art Workshop</strong>. Slots will resolve automatically as seats get freed.</p>
              </div>
              <div className="p-3 bg-gray-50 border border-gray-150 rounded-xl flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                <p className="text-xs text-slate-750">A premium discount code of 20% venue coordinates is loaded for your next published organizer listing.</p>
              </div>
            </div>
          </section>
        )}

        {activeSidebarTab === 'settings' && (
          <section className="bg-white border border-gray-100 rounded-[2rem] p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 mb-2 uppercase tracking-wider">Interface Settings</h3>
            <p className="text-xs text-gray-400">Manage standard calendar syncing, timezone constraints, and automated RSVP notifications.</p>
            <div className="space-y-4 text-xs">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                <span className="text-slate-750 font-semibold">Enable calendar synced alerts</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                <span className="text-slate-750 font-semibold">Notify me 2 hours prior to start timeline</span>
              </label>
            </div>
          </section>
        )}

        {/* My Events Subsections */}
        {(activeSidebarTab === 'events' || activeSidebarTab === 'completed') && (
          <div className="space-y-8">
            {/* Upcoming Section Table */}
            {activeSidebarTab === 'events' && (
              <div className="bg-white rounded-[1.5rem] border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4.5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                  <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">Upcoming Registered Events</h3>
                  <button 
                    onClick={() => onNavigate('browse')}
                    className="text-indigo-600 text-xs font-bold hover:underline"
                  >
                    Browse More Catalog
                  </button>
                </div>

                {userUpcomingRegs.length === 0 ? (
                  <div className="p-10 text-center text-xs text-gray-400">
                    No upcoming registrations found. Visit browse events to sign up now.
                  </div>
                ) : (
                  <div className="overflow-x-auto w-full">
                    <table className="w-full text-left text-xs min-w-[500px]">
                      <thead>
                        <tr className="bg-slate-50 text-gray-400 uppercase tracking-widest border-b border-gray-100">
                          <th className="px-6 py-3 font-semibold text-[10px]">Event Name</th>
                          <th className="px-6 py-3 font-semibold text-[10px]">Timing Date</th>
                          <th className="px-6 py-3 font-semibold text-[10px]">RSVP Status</th>
                          <th className="px-6 py-3 font-semibold text-[10px] text-right">Coordinate Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {userUpcomingRegs.map((reg) => {
                          const ev = events.find(e => e.id === reg.eventId);
                          if (!ev) return null;

                          return (
                            <tr key={reg.id} className="hover:bg-slate-50/60 transition-colors">
                              <td className="px-6 py-4 font-bold text-slate-800">
                                <div className="flex items-center gap-2.5">
                                  <div className="p-2 bg-indigo-50/80 rounded-xl shrink-0">
                                    {getEventIcon(ev.type)}
                                  </div>
                                  <div>
                                    <span className="font-bold text-gray-900 block">{ev.name}</span>
                                    <span className="text-[10px] text-gray-400 font-normal">{ev.location}</span>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-gray-500 whitespace-nowrap">
                                {new Date(ev.startDate).toLocaleDateString([], { month: 'short', day: '2-digit', year: 'numeric' })}
                              </td>
                              <td className="px-6 py-4">
                                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                  reg.status === 'Confirmed' 
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                                    : 'bg-amber-50 text-amber-700 border border-amber-100'
                                }`}>
                                  {reg.status}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-right">
                                <button
                                  onClick={() => handleCancelClick(ev.id)}
                                  className="p-2 hover:bg-rose-50 text-gray-400 hover:text-rose-600 rounded-xl transition-all"
                                  title="Cancel RSVP"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Completed Section Table */}
            {activeSidebarTab === 'completed' && (
              <div className="bg-white rounded-[1.5rem] border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4.5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                  <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">Completed Event History</h3>
                  <span className="text-xs text-gray-400 font-medium">Verify ratings & give insights</span>
                </div>

                {userCompletedRegs.length === 0 ? (
                  <div className="p-10 text-center text-xs text-gray-400">
                    No completed event histories verified.
                  </div>
                ) : (
                  <div className="overflow-x-auto w-full">
                    <table className="w-full text-left text-xs min-w-[500px]">
                      <thead>
                        <tr className="bg-slate-50 text-gray-400 uppercase border-b border-gray-100">
                          <th className="px-6 py-3 font-semibold text-[10px]">Event Name</th>
                          <th className="px-6 py-3 font-semibold text-[10px]">Date Attended</th>
                          <th className="px-6 py-3 font-semibold text-[10px]">Platform Check</th>
                          <th className="px-6 py-3 font-semibold text-[10px]">Your Star Rating</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {userCompletedRegs.map((reg) => {
                          const ev = events.find(e => e.id === reg.eventId);
                          if (!ev) return null;

                          return (
                            <tr key={reg.id} className="hover:bg-slate-50/60 transition-colors">
                              <td className="px-6 py-4 font-bold text-slate-800">
                                <span className="font-bold text-gray-950 block">{ev.name}</span>
                                <span className="text-[10px] text-gray-400 font-normal">{ev.location}</span>
                              </td>
                              <td className="px-6 py-4 text-gray-500 whitespace-nowrap">
                                {new Date(ev.startDate).toLocaleDateString([], { month: 'short', day: '2-digit', year: 'numeric' })}
                              </td>
                              <td className="px-6 py-4">
                                <span className="inline-flex items-center gap-1.5 text-emerald-600 font-semibold text-xs">
                                  <Eye className="w-3.5 h-3.5 fill-emerald-100" />
                                  Attended
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                {/* Interactive star triggers */}
                                <div className="flex gap-1">
                                  {[1, 2, 3, 4, 5].map((star) => {
                                    const ratingValue = reg.rating || 0;
                                    const isFilled = hoverRating !== null 
                                      ? star <= hoverRating 
                                      : star <= ratingValue;

                                    return (
                                      <button
                                        key={star}
                                        type="button"
                                        onMouseEnter={() => setHoverRating(star)}
                                        onMouseLeave={() => setHoverRating(null)}
                                        onClick={() => submitRating(reg.id, star)}
                                        className="p-1.5 rounded-full hover:bg-indigo-50 transition-all focus:outline-none"
                                        title={`Give ${star} Stars`}
                                      >
                                        <Star className={`w-4 h-4 transition-all ${
                                          isFilled 
                                            ? 'text-amber-400 fill-amber-400 scale-110' 
                                            : 'text-gray-200 hover:text-amber-200'
                                        }`} />
                                      </button>
                                    );
                                  })}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

      </main>
    </div>
  );
}
