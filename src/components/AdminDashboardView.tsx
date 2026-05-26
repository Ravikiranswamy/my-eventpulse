import { useState } from 'react';
import { ViewType, Event } from '../types';
import { 
  BarChart, Users, Award, ShieldAlert, Calendar, Mail, Settings, DollarSign,
  TrendingUp, TrendingDown, Search, Plus, Eye, Edit, ChevronLeft, ChevronRight, Sparkles, FileDown, Activity, PlayCircle
} from 'lucide-react';

interface AdminDashboardViewProps {
  events: Event[];
  onNavigate: (view: ViewType) => void;
  onSelectEventForEdit?: (eventId: string) => void;
}

export default function AdminDashboardView({ events, onNavigate, onSelectEventForEdit }: AdminDashboardViewProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'events' | 'users' | 'payments' | 'analytics' | 'emails' | 'settings'>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [adminToast, setAdminToast] = useState<string | null>(null);

  // Stats constants aligned with mockups
  const kpis = [
    {
      title: 'Total Events',
      value: '1,284',
      delta: '12%',
      trendingUp: true,
      icon: Calendar,
      themeColor: 'text-indigo-600 bg-indigo-50 border-indigo-100',
    },
    {
      title: 'Active Users',
      value: '42.5k',
      delta: '8%',
      trendingUp: true,
      icon: Users,
      themeColor: 'text-emerald-700 bg-emerald-50 border-emerald-105',
    },
    {
      title: 'Tickets Sold',
      value: '8,902',
      delta: '3%',
      trendingUp: false,
      icon: PlayCircle,
      themeColor: 'text-rose-700 bg-rose-50 border-rose-100',
    },
    {
      title: 'Revenue (₹)',
      value: '₹12.4M',
      delta: '24%',
      trendingUp: true,
      icon: DollarSign,
      themeColor: 'text-indigo-800 bg-indigo-100/50 border-indigo-200',
    }
  ];

  // Search logic on platform events
  const filteredEvents = events.filter(e => {
    const query = searchQuery.toLowerCase();
    return (
      e.name.toLowerCase().includes(query) || 
      e.location.toLowerCase().includes(query) ||
      e.type.toLowerCase().includes(query)
    );
  });

  const handleExportReport = () => {
    setAdminToast("Exporting platform analytics report to CSV/PDF...");
    setTimeout(() => {
      setAdminToast("Export loaded! Download initialized silently.");
    }, 2500);
    setTimeout(() => setAdminToast(null), 5000);
  };

  const handleActionClick = (actionName: string) => {
    setAdminToast(`Simulation: ${actionName} control triggered in Admin console.`);
    setTimeout(() => setAdminToast(null), 3000);
  };

  return (
    <div className="flex flex-col xl:flex-row gap-8 min-h-screen pb-12 bg-slate-50/20 -mx-5 md:-mx-8 p-5 md:p-8">
      
      {/* Toast alerts */}
      {adminToast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 border border-slate-705 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-2 text-xs animate-bounce">
          <Sparkles className="text-indigo-400 w-4 h-4" />
          <span>{adminToast}</span>
        </div>
      )}

      {/* Admin Lateral Sidebar */}
      <aside className="w-full xl:w-60 bg-slate-900 text-white rounded-[2rem] p-6 flex flex-col justify-between gap-10 shadow-xl shrink-0">
        <div>
          <div className="flex items-center gap-2 mb-8 px-1">
            <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white font-extrabold shadow-sm shadow-indigo-400/20">
              E
            </div>
            <span className="text-base font-extrabold tracking-tight text-white">EventPulse Admin</span>
          </div>

          <nav className="flex flex-col gap-1.5">
            <button
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all focus:outline-none ${
                activeTab === 'overview'
                  ? 'bg-white/10 text-white border-l-4 border-indigo-300 pl-3'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Activity className="w-4 h-4" />
              Overview
            </button>

            <button
              onClick={() => {
                setActiveTab('events');
                handleActionClick('All Events overview');
              }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all focus:outline-none ${
                activeTab === 'events'
                  ? 'bg-white/10 text-white border-l-4 border-indigo-300 pl-3'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Calendar className="w-4 h-4" />
              All Events
            </button>

            <button
              onClick={() => {
                setActiveTab('users');
                handleActionClick('Active Users breakdown');
              }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all focus:outline-none ${
                activeTab === 'users'
                  ? 'bg-white/10 text-white border-l-4 border-indigo-300 pl-3'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Users className="w-4 h-4" />
              Users Directory
            </button>

            <button
              onClick={() => {
                setActiveTab('payments');
                handleActionClick('Payment tracking streams');
              }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all focus:outline-none ${
                activeTab === 'payments'
                  ? 'bg-white/10 text-white border-l-4 border-indigo-300 pl-3'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <DollarSign className="w-4 h-4" />
              Payments
            </button>

            <button
              onClick={() => {
                setActiveTab('analytics');
                handleActionClick('Platform performance logs');
              }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all focus:outline-none ${
                activeTab === 'analytics'
                  ? 'bg-white/10 text-white border-l-4 border-indigo-300 pl-3'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Activity className="w-4 h-4 animate-pulse" />
              Analytics metrics
            </button>

            <button
              onClick={() => {
                setActiveTab('emails');
                handleActionClick('Email template builder');
              }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all focus:outline-none ${
                activeTab === 'emails'
                  ? 'bg-white/10 text-white border-l-4 border-indigo-300 pl-3'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Mail className="w-4 h-4" />
              Emails coordinator
            </button>

            <div className="h-px bg-white/10 my-2" />

            <button
              onClick={() => {
                setActiveTab('settings');
                handleActionClick('System parameters configuration');
              }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all focus:outline-none ${
                activeTab === 'settings'
                  ? 'bg-white/10 text-white border-l-4 border-indigo-300 pl-3'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Settings className="w-4 h-4" />
              Platform Settings
            </button>
          </nav>
        </div>

        {/* Profile identity footer details */}
        <div className="p-3.5 bg-white/5 rounded-2xl border border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white font-extrabold text-xs">
              AD
            </div>
            <div>
              <span className="font-bold text-white text-[11px] block">Admin User</span>
              <span className="text-[9px] text-gray-400">admin@eventpulse.com</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Admin Content Panel */}
      <main className="flex-1 flex flex-col gap-8">
        
        {/* Navigation dashboard titles row */}
        <header className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between border-b border-gray-100 pb-5">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2">
              <ShieldAlert className="w-6 h-6 text-indigo-600 fill-indigo-100" />
              Dashboard Overview
            </h1>
            <p className="text-xs text-gray-400 mt-0.5">Realtime monitoring coordinates and registration capacity indices platform-wide.</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportReport}
              className="flex items-center gap-1.5 px-4.5 py-3 border border-gray-200 hover:border-indigo-200 text-indigo-600 hover:bg-indigo-50/20 rounded-xl text-xs font-bold transition-all active:scale-95 focus:outline-none"
            >
              <FileDown className="w-4 h-4" />
              Export Report
            </button>

            <button
              onClick={() => onNavigate('create')}
              className="bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white flex items-center gap-1.5 px-5 py-3 rounded-xl text-xs font-bold shadow-md shadow-indigo-650/15 transition-all focus:outline-none"
            >
              <Plus className="w-4 h-4" />
              Create Event
            </button>
          </div>
        </header>

        {/* KPI Grid list */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {kpis.map((kpi, idx) => {
            const Icon = kpi.icon;
            return (
              <div 
                key={idx} 
                className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-2.5 rounded-xl ${kpi.themeColor}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5 ${
                    kpi.trendingUp 
                      ? 'bg-emerald-50 text-emerald-700' 
                      : 'bg-rose-50 text-rose-700'
                  }`}>
                    <TrendingUp className={`w-3 h-3 ${!kpi.trendingUp && 'rotate-180'}`} /> {kpi.delta}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 text-[10px] font-bold uppercase tracking-wider block">{kpi.title}</span>
                  <span className="text-2xl font-extrabold text-slate-900 mt-1 block">{kpi.value}</span>
                </div>
              </div>
            );
          })}
        </section>

        {/* Recent Events table layout */}
        <section className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gray-50/50">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">Recent Events Lifecycle</h3>
              <p className="text-[11px] text-gray-400 mt-0.5">Review, moderate and align published listings.</p>
            </div>

            {/* In table search box */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input 
                type="text"
                placeholder="Search platform events..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-8 py-2.5 bg-white border border-gray-200/80 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 font-bold text-[10px]"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto w-full">
            <table className="w-full text-left text-xs min-w-[650px]">
              <thead>
                <tr className="bg-slate-50 text-gray-400 uppercase border-b border-gray-100">
                  <th className="px-6 py-3 font-semibold text-[10px]">Event Name Details</th>
                  <th className="px-6 py-3 font-semibold text-[10px]">Typology Tag</th>
                  <th className="px-6 py-3 font-semibold text-[10px]">RSVP Registrations</th>
                  <th className="px-6 py-3 font-semibold text-[10px] text-right">Coordinate Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium">
                {filteredEvents.map((event) => {
                  const isFinished = new Date(event.startDate) < new Date('2024-05-23T14:26:09Z');
                  const rsvpStatus = event.isLive 
                    ? 'Live' 
                    : isFinished 
                      ? 'Done' 
                      : 'Upcoming';

                  return (
                    <tr key={event.id} className="hover:bg-slate-50/60 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img 
                            src={event.image} 
                            alt={event.name} 
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded-lg object-cover shrink-0 border border-gray-100 shadow-sm" 
                          />
                          <div>
                            <span className="font-bold text-gray-950 block leading-tight">{event.name}</span>
                            <span className="text-[10px] text-gray-400 font-normal">{event.location}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 rounded-full text-[9px] font-extrabold bg-indigo-50 text-indigo-700 tracking-wider uppercase">
                          {event.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-800">
                        {event.registeredCount.toLocaleString()} / {event.maxCapacity.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => {
                              onNavigate('browse');
                              handleActionClick(`Viewing details of ${event.name}`);
                            }}
                            className="p-1 px-2.5 hover:bg-indigo-50 text-indigo-600 font-bold text-[10px] flex items-center gap-1 rounded-lg transition-all"
                            title="Quick Monitor View"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Verify
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="px-6 py-4 bg-slate-50/40 border-t border-gray-100 flex justify-between items-center text-xs text-on-surface-variant font-medium">
            <span>Showing 1 to {filteredEvents.length} of {events.length} platform events</span>
            <div className="flex gap-1.5">
              <button disabled className="p-2 border border-gray-200 hover:bg-white rounded-lg transition-all opacity-50 cursor-not-allowed">
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button className="p-2 border border-gray-200 hover:bg-white rounded-lg transition-all">
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>

        {/* Bottom Chart segment layouts */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Capacity Monitoring progress stack */}
          <div className="lg:col-span-2 bg-white rounded-[2rem] p-6 border border-gray-100 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider mb-1">Capacity Monitoring</h3>
              <p className="text-[10px] text-gray-400 mb-6">Track filled allocations across high profile published coordinates in realtime.</p>
            </div>

            <div className="space-y-4 pt-2">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-800 font-bold">Tech Summit 2024</span>
                  <span className="text-indigo-600 font-bold">90% Full</span>
                </div>
                <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-600 rounded-full" style={{ width: '90%' }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-800 font-bold">Design Week Gala</span>
                  <span className="text-indigo-600 font-bold">91% Full</span>
                </div>
                <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-600 rounded-full" style={{ width: '91%' }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-800 font-bold">AI Developers Meet</span>
                  <span className="text-emerald-600 font-bold">100% Full</span>
                </div>
                <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: '100%' }} />
                </div>
              </div>
            </div>
          </div>

          {/* Event category interactive breakdown donut chart */}
          <div className="bg-white rounded-[2rem] p-6 border border-gray-100 shadow-sm flex flex-col items-center justify-between text-center gap-6">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider self-start">Platform Category Types</h3>
            
            <div className="relative w-36 h-36 flex items-center justify-center">
              {/* SVG donut chart simulation */}
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#EEF2FF" strokeWidth="3" />
                <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#6366F1" strokeWidth="3.2" strokeDasharray="70 100" />
                <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#10B981" strokeWidth="3.2" strokeDasharray="30 100" strokeDashoffset="-70" />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-extrabold text-slate-900 leading-none">128</span>
                <span className="text-[10px] text-gray-400 mt-0.5 tracking-wider uppercase font-semibold">Total Types</span>
              </div>
            </div>

            <div className="w-full space-y-2 text-xs font-semibold">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                  <span className="text-gray-500 text-[11px]">Corporate & conferences</span>
                </div>
                <span className="text-slate-900 font-bold">70%</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  <span className="text-gray-500 text-[11px]">Social Gatherings & cultural</span>
                </div>
                <span className="text-slate-900 font-bold">30%</span>
              </div>
            </div>
          </div>

        </section>

      </main>
    </div>
  );
}
