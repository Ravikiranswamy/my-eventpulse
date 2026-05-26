import { ViewType } from '../types';

interface FooterProps {
  onNavigate: (view: ViewType) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="w-full mt-16 border-t border-slate-100 bg-white">
      <div className="flex flex-col md:flex-row justify-between items-center w-full px-5 md:px-8 py-8 max-w-7xl mx-auto gap-6 text-sm text-gray-500">
        <div className="flex flex-col items-center md:items-start gap-1">
          <button 
            onClick={() => onNavigate('landing')} 
            className="text-lg font-extrabold text-indigo-600 tracking-tight cursor-pointer focus:outline-none"
          >
            EventPulse
          </button>
          <span className="text-xs text-gray-400">© 2024 EventPulse Inc. All rights reserved.</span>
        </div>

        <div className="flex flex-wrap justify-center gap-6">
          <button
            onClick={() => onNavigate('browse')}
            className="text-xs font-semibold text-gray-500 hover:text-indigo-600 transition-colors"
          >
            Browse Events
          </button>
          <button
            onClick={() => onNavigate('create')}
            className="text-xs font-semibold text-gray-500 hover:text-indigo-600 transition-colors"
          >
            Organize & Host
          </button>
          <a href="#" className="text-xs font-semibold hover:text-indigo-600 transition-colors">
            Privacy Policy
          </a>
          <a href="#" className="text-xs font-semibold hover:text-indigo-600 transition-colors">
            Terms of Service
          </a>
          <a href="#" className="text-xs font-semibold hover:text-indigo-600 transition-colors">
            Help Center
          </a>
          <a href="#" className="text-xs font-semibold hover:text-indigo-600 transition-colors">
            Careers
          </a>
        </div>
      </div>
    </footer>
  );
}
