import { Sparkles, Plus, Calendar, ShieldAlert, LogIn } from 'lucide-react';
import { ViewType, User } from '../types';

interface HeaderProps {
  currentView: ViewType;
  onNavigate: (view: ViewType) => void;
  user: User | null;
  onSignIn?: () => void;
  onSignOut?: () => void;
}

export default function Header({ currentView, onNavigate, user, onSignIn, onSignOut }: HeaderProps) {
  return (
    <header className="w-full sticky top-0 z-50 bg-white border-b border-indigo-50/80 backdrop-blur-md bg-opacity-90 h-20 transition-all">
      <div className="flex justify-between items-center w-full px-5 md:px-8 max-w-7xl mx-auto h-full">
        <div className="flex items-center gap-10">
          {/* Logo */}
          <button 
            onClick={() => onNavigate('landing')} 
            className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-indigo-600 hover:opacity-90 transition-opacity focus:outline-none"
            id="brand-logo"
          >
            <Sparkles className="w-6 h-6 text-indigo-500 fill-indigo-200 animate-pulse" />
            <span className="bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">EventPulse</span>
          </button>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-2">
            <button
              id="nav-browse"
              onClick={() => onNavigate('browse')}
              className={`px-4 py-2 rounded-full text-[14px] font-semibold tracking-wide transition-all ${
                currentView === 'browse'
                  ? 'text-indigo-600 bg-indigo-50/60'
                  : 'text-gray-500 hover:text-indigo-600 hover:bg-gray-50'
              }`}
            >
              Browse Events
            </button>
            <button
              id="nav-create"
              onClick={() => onNavigate('create')}
              className={`px-4 py-2 rounded-full text-[14px] font-semibold tracking-wide transition-all ${
                currentView === 'create'
                  ? 'text-indigo-600 bg-indigo-50/60'
                  : 'text-gray-500 hover:text-indigo-600 hover:bg-gray-50'
              }`}
            >
              Organize
            </button>
            <button
              id="nav-landing"
              onClick={() => onNavigate('landing')}
              className={`px-4 py-2 rounded-full text-[14px] font-semibold tracking-wide transition-all ${
                currentView === 'landing'
                  ? 'text-indigo-600 bg-indigo-50/60'
                  : 'text-gray-500 hover:text-indigo-600 hover:bg-gray-50'
              }`}
            >
              About
            </button>
          </nav>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          {/* Quick Creator Button */}
          <button
            id="header-create-btn"
            onClick={() => onNavigate('create')}
            className="hidden sm:flex items-center gap-1.5 px-4 py-2 text-[13px] font-bold text-indigo-600 border border-indigo-200 rounded-full hover:bg-indigo-50/40 active:scale-95 transition-all focus:outline-none"
          >
            <Plus className="w-4 h-4" />
            Create Event
          </button>

          {/* Switch Dashboards Quick Controls */}
          <button
            id="header-user-dashboard-btn"
            onClick={() => onNavigate('user-dashboard')}
            className={`flex items-center gap-1.5 px-3 py-2 text-[13px] font-semibold rounded-full transition-all focus:outline-none ${
              currentView === 'user-dashboard'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-indigo-50/50 hover:bg-indigo-100/60 text-indigo-700'
            }`}
            title="User Profile Dashboard"
          >
            <Calendar className="w-4 h-4" />
            <span className="hidden leading-none xs:inline">My Hub</span>
          </button>

          {/* Admin Dashboard Control */}
          <button
            id="header-admin-dashboard-btn"
            onClick={() => onNavigate('admin-dashboard')}
            className={`flex items-center gap-1.5 px-3 py-2 text-[13px] font-semibold rounded-full transition-all focus:outline-none ${
              currentView === 'admin-dashboard'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-slate-100 hover:bg-slate-200/80 text-slate-700'
            }`}
            title="Platform Management Portal"
          >
            <ShieldAlert className="w-4 h-4" />
            <span className="hidden leading-none xs:inline">Admin</span>
          </button>

          {/* User profile details or sign in option */}
          {user ? (
            <div className="flex items-center gap-3">
              <div 
                onClick={() => onNavigate('user-dashboard')}
                className="flex items-center gap-2 p-1 pl-2 pr-2.5 rounded-full hover:bg-gray-50 cursor-pointer border border-transparent hover:border-gray-100 transition-all"
                title={`${user.name}'s Dashboard`}
              >
                <img 
                  src={user.avatar} 
                  alt={user.name} 
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full border border-indigo-200 object-cover"
                />
              </div>
              <button
                onClick={onSignOut}
                id="header-signout-btn"
                className="text-[12px] font-bold text-gray-500 hover:text-red-500 transition-colors px-2 py-1 focus:outline-none"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              onClick={onSignIn}
              id="header-signin-btn"
              className="flex items-center gap-1.5 px-4.5 py-2 text-[13px] font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition-all rounded-full shadow-sm focus:outline-none"
            >
              <LogIn className="w-4 h-4" />
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
