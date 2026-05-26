import { Briefcase, Heart, Cake, Laptop, Hammer, Mic, Sparkles, ArrowRight } from 'lucide-react';
import { ViewType } from '../types';

interface LandingViewProps {
  onNavigate: (view: ViewType) => void;
  onSelectCategory: (category: string) => void;
}

export default function LandingView({ onNavigate, onSelectCategory }: LandingViewProps) {
  const categories = [
    {
      name: 'Corporate',
      description: 'Streamlined planning for professional offsites, team building, and company galas.',
      bgColor: 'bg-blue-50/70 border-blue-100 hover:bg-blue-50',
      iconColor: 'bg-indigo-600 text-white',
      titleColor: 'text-indigo-700',
      icon: Briefcase,
    },
    {
      name: 'Wedding',
      description: 'Elegant registries, timelines, and user lists for your special milestone celebration, handled with core care.',
      bgColor: 'bg-pink-50/70 border-pink-100 hover:bg-pink-100/50',
      iconColor: 'bg-[#D81B60] text-white',
      titleColor: 'text-[#D81B60]',
      icon: Heart,
    },
    {
      name: 'Birthday',
      description: 'Fun invites and status tracking for the perfect anniversary or milestone event for friends & loved ones.',
      bgColor: 'bg-amber-50/70 border-amber-100 hover:bg-amber-100/50',
      iconColor: 'bg-amber-600 text-white',
      titleColor: 'text-amber-700',
      icon: Cake,
    },
    {
      name: 'Conferences',
      description: 'Manage high profile speakers, timelines, schedules, and ticket allocations for large-scale professional workshops.',
      bgColor: 'bg-emerald-50/70 border-emerald-100 hover:bg-emerald-100/50',
      iconColor: 'bg-emerald-600 text-white',
      titleColor: 'text-emerald-700',
      icon: Laptop,
    },
    {
      name: 'Workshops',
      description: 'Interactive educational modules with automatic registration, pricing controls, and secure workspace options.',
      bgColor: 'bg-orange-50/70 border-orange-100 hover:bg-orange-100/50',
      iconColor: 'bg-orange-600 text-white',
      titleColor: 'text-orange-700',
      icon: Hammer,
    },
    {
      name: 'Concerts',
      description: 'Full-stage coordination, audio logistics, and quick guest support for indie acoustics or visual showcases.',
      bgColor: 'bg-purple-50/70 border-purple-100 hover:bg-purple-100/50',
      iconColor: 'bg-purple-600 text-white',
      titleColor: 'text-purple-700',
      icon: Mic,
    },
  ];

  const handleCategoryClick = (categoryName: string) => {
    // Standardize category name map if needed
    onSelectCategory(categoryName);
    onNavigate('browse');
  };

  return (
    <div className="flex flex-col gap-16">
      {/* Immersive Hero Section */}
      <section className="relative h-[550px] flex items-center justify-center rounded-[2.5rem] overflow-hidden shadow-lg mx-2 md:mx-4 mt-4">
        <div className="absolute inset-0 z-0">
          <img 
            className="w-full h-full object-cover" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBxoagMT5bu7NsWiPIz7ph2V5Y_Fw6BEbeheHrm7ml28Wqyxrh9DibOJgOkyZYc-9eFxPuctpAHIDY4033jb4CIKXa4yk3rWXRgJ-Hi0eYiY0r-VF6WA4C1FbID8BW07vdb_v2dpCrOWPvBk7icwh82ndTFfesGi2hZMRq58kBaKpUjpgAciAo_WNpntXmNr1gSFFPOtgt-zSE-bYZexUqZJXRk7AdyYhEExlKFd603jVu29X9PWX1DYgCbfKXgvvIUCN17NhqQZrE"
            alt="Evening garden party with sparkling lights and smiling social interactions" 
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-[1px]" />
        </div>
        
        <div className="relative z-10 text-center px-6 max-w-4xl flex flex-col items-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/15 backdrop-blur-md rounded-full text-xs font-bold text-indigo-200 uppercase tracking-widest mb-6 border border-white/10 shadow-sm animate-bounce">
            <Sparkles className="w-3.5 h-3.5 fill-indigo-300 text-indigo-300" />
            Empowering Event Experts
          </div>
          
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white tracking-tight leading-tight md:leading-none max-w-3xl mb-6">
            Plan Your <span className="text-indigo-300">Perfect Event</span>
          </h1>
          
          <p className="text-base sm:text-lg md:text-xl text-gray-200/90 mb-10 max-w-2xl text-center leading-relaxed">
            From intimate birthdays to global technology summits, EventPulse delivers the clean local tools to create, explore, and organize experiences that matter.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-center w-full max-w-md">
            <button 
              id="hero-primary-cta"
              onClick={() => onNavigate('create')}
              className="w-full sm:w-auto px-10 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-base font-bold shadow-lg shadow-indigo-500/20 active:scale-95 transition-all focus:outline-none"
            >
              Get Started Free
            </button>
            <button 
              id="hero-secondary-cta"
              onClick={() => onNavigate('browse')}
              className="w-full sm:w-auto bg-white/15 hover:bg-white/20 active:scale-95 text-white font-bold text-base px-10 py-4 rounded-2xl border border-white/20 backdrop-blur-md transition-all focus:outline-none"
            >
              Explore Events
            </button>
          </div>
        </div>
      </section>

      {/* Category Grid Section */}
      <section className="py-6 max-w-7xl mx-auto px-5 w-full">
        <div className="text-center mb-12">
          <span className="text-indigo-600 font-bold text-xs tracking-widest uppercase">Categories</span>
          <h2 className="text-3xl font-extrabold text-gray-900 mt-2">Tailored for Every Occasion</h2>
          <p className="text-gray-500 text-sm mt-1 max-w-md mx-auto">Click any occasion category card to view corresponding listings live in our browser.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <div 
                key={idx} 
                id={`cat-card-${cat.name.toLowerCase()}`}
                onClick={() => handleCategoryClick(cat.name)}
                className={`group relative overflow-hidden rounded-[2rem] border p-8 hover:shadow-xl transition-all hover:-translate-y-1 duration-300 flex flex-col items-center text-center cursor-pointer ${cat.bgColor}`}
              >
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300 ${cat.iconColor}`}>
                  <Icon className="w-7 h-7" />
                </div>
                <h3 className={`text-xl font-bold mb-2 ${cat.titleColor}`}>{cat.name}</h3>
                <p className="text-xs text-gray-500 leading-relaxed max-w-xs">{cat.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Dynamic CTA Banner */}
      <section className="px-5 max-w-7xl mx-auto w-full mb-6">
        <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-[2.5rem] p-8 md:p-14 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden shadow-xl shadow-indigo-900/15">
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full -mr-40 -mt-40 pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-indigo-500/10 rounded-full pointer-events-none" />
          
          <div className="flex-1 text-center md:text-left relative z-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">Ready to host your next event?</h2>
            <p className="text-indigo-100 text-xs sm:text-sm max-w-md">Join over 50,000 professional planners who utilize EventPulse to orchestrate high quality social conferences.</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto relative z-10">
            <button 
              id="cta-create-now-btn"
              onClick={() => onNavigate('create')}
              className="bg-gray-900 text-white hover:bg-slate-850 px-8 py-4 rounded-2xl text-[14px] font-bold active:scale-95 transition-all text-center focus:outline-none"
            >
              Start Planning Now
            </button>
            <button 
              id="cta-view-demo-btn"
              onClick={() => onNavigate('browse')}
              className="bg-transparent border border-white/30 hover:bg-white/10 text-white px-8 py-4 rounded-2xl text-[14px] font-bold active:scale-95 transition-all flex items-center justify-center gap-1.5 focus:outline-none"
            >
              Browse Catalog
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
