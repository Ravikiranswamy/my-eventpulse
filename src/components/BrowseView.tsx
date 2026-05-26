import React, { useState } from 'react';
import { MapPin, ArrowRight, Share2, Award, Calendar, Phone, Mail, Sparkles } from 'lucide-react';
import { Event, Registration } from '../types';

interface BrowseViewProps {
  events: Event[];
  registrations: Registration[];
  onRegisterEvent: (eventId: string) => void;
  onCancelRegistration: (eventId: string) => void;
  selectedCategoryFilter: string | null;
  onResetCategoryFilter: () => void;
}

export default function BrowseView({
  events,
  registrations,
  onRegisterEvent,
  onCancelRegistration,
  selectedCategoryFilter,
  onResetCategoryFilter
}: BrowseViewProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'live' | 'upcoming'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Categories helper to map visually stunning badges
  const getCategoryTheme = (type: string) => {
    switch (type) {
      case 'Tech & Business':
      case 'Corporate':
        return 'bg-blue-100/90 text-blue-800 border-blue-200';
      case 'Entertainment':
      case 'Concerts':
        return 'bg-emerald-100/95 text-emerald-800 border-emerald-200';
      case 'Networking':
      case 'Workshops':
        return 'bg-amber-100/90 text-amber-800 border-amber-200';
      case 'Culture':
        return 'bg-purple-100/90 text-purple-800 border-purple-200';
      case 'Learning':
        return 'bg-teal-100/90 text-teal-800 border-teal-200';
      default:
        return 'bg-indigo-100/90 text-indigo-800 border-indigo-200';
    }
  };

  // Check if current event is registered by user
  const getRegistrationStatus = (eventId: string) => {
    return registrations.find(r => r.eventId === eventId);
  };

  // Filter logic
  const filteredEvents = events.filter(e => {
    // 1. Search Query
    const normalizedQuery = searchQuery.toLowerCase();
    const matchesSearch = 
      e.name.toLowerCase().includes(normalizedQuery) || 
      e.location.toLowerCase().includes(normalizedQuery) ||
      e.type.toLowerCase().includes(normalizedQuery);

    // 2. Tab selection
    const matchesTab = 
      activeTab === 'all' || 
      (activeTab === 'live' && e.isLive) || 
      (activeTab === 'upcoming' && !e.isLive);

    // 3. Category Filter from landing page
    const matchesCategory = 
      !selectedCategoryFilter || 
      e.type.toLowerCase() === selectedCategoryFilter.toLowerCase() ||
      (selectedCategoryFilter === 'Conferences' && e.type === 'Tech & Business') ||
      (selectedCategoryFilter === 'Workshops' && e.type === 'Learning');

    return matchesSearch && matchesTab && matchesCategory;
  });

  const handleRegisterClick = (eventId: string) => {
    const isRegistered = getRegistrationStatus(eventId);
    if (isRegistered) {
      onCancelRegistration(eventId);
      setSuccessToast(`Cancelled registration for the event.`);
      setTimeout(() => setSuccessToast(null), 3000);
    } else {
      onRegisterEvent(eventId);
      const ev = events.find(e => e.id === eventId);
      setSuccessToast(`Successfully registered for ${ev?.name || 'the event'}!`);
      setTimeout(() => setSuccessToast(null), 3500);
    }
  };

  const handleShareClick = (e: React.MouseEvent, event: Event) => {
    e.stopPropagation();
    navigator.clipboard.writeText(`Check out ${event.name} in EventPulse! Location: ${event.location}.`);
    setSuccessToast(`Copied event details to clipboard!`);
    setTimeout(() => setSuccessToast(null), 2000);
  };

  const activeEvent = events.find(e => e.id === selectedEventId);

  return (
    <div className="flex flex-col gap-10">
      {/* Toast Notifications */}
      {successToast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-6 py-3.5 rounded-2xl shadow-xl flex items-center gap-2.5 max-w-sm transition-all text-xs border border-slate-700 animate-bounce">
          <Sparkles className="w-4 h-4 text-emerald-400 fill-emerald-400" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Header & Filters Section */}
      <section className="flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Discover amazing experiences</h1>
          <p className="text-gray-500 text-sm mt-1">Find events that match your interest and professional energy.</p>
        </div>

        {selectedCategoryFilter && (
          <div className="inline-flex items-center gap-2.5 self-start px-4.5 py-1.5 bg-indigo-50 border border-indigo-100 rounded-full text-xs font-semibold text-indigo-700">
            <span>Occasion Category: <strong className="font-bold">{selectedCategoryFilter}</strong></span>
            <button 
              onClick={onResetCategoryFilter} 
              className="hover:bg-indigo-100 hover:text-indigo-900 p-0.5 rounded-full transition-all text-[10px]"
              title="Clear Category Filter"
            >
              ✕
            </button>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
          {/* Custom Pills */}
          <div className="flex flex-wrap gap-2 items-center">
            <button
              id="tab-live"
              onClick={() => setActiveTab('live')}
              className={`flex items-center gap-1.5 px-5 py-2.5 rounded-full shadow-sm text-xs font-bold border transition-all active:scale-95 ${
                activeTab === 'live'
                  ? 'bg-red-50 text-red-700 border-red-200'
                  : 'bg-white text-gray-600 border-gray-100 hover:bg-gray-50'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />
              Live Now
            </button>

            <button
              id="tab-upcoming"
              onClick={() => setActiveTab('upcoming')}
              className={`flex items-center gap-1.5 px-5 py-2.5 rounded-full shadow-sm text-xs font-bold border transition-all active:scale-95 ${
                activeTab === 'upcoming'
                  ? 'bg-indigo-50/80 text-indigo-700 border-indigo-100'
                  : 'bg-white text-gray-600 border-gray-100 hover:bg-gray-50'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              Upcoming
            </button>

            <button
              id="tab-all"
              onClick={() => {
                setActiveTab('all');
                onResetCategoryFilter();
              }}
              className={`flex items-center gap-1.5 px-5 py-2.5 rounded-full shadow-sm text-xs font-bold border transition-all active:scale-95 ${
                activeTab === 'all' && !selectedCategoryFilter
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-indigo-500/10'
                  : 'bg-white text-gray-600 border-gray-100 hover:bg-gray-50'
              }`}
            >
              All Events
            </button>
          </div>

          {/* Search bar input for matching */}
          <div className="relative">
            <input 
              type="text" 
              placeholder="Search by city or title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-64 pl-4 pr-10 py-2.5 bg-white border border-gray-200/85 rounded-2xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-gray-400"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 font-bold text-xs"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Bento style card layout */}
      {filteredEvents.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 bg-gray-50/50 border border-dashed border-gray-200 rounded-[2.5rem] py-16 text-center">
          <Calendar className="w-12 h-12 text-gray-300 mb-3" />
          <h3 className="text-base font-bold text-gray-700">No events match your criteria</h3>
          <p className="text-gray-400 text-xs mt-1 max-w-xs">Try adjusting your filters, searching a different city, or resetting the filters to browse the entire directory.</p>
          <button 
            onClick={() => {
              setActiveTab('all');
              setSearchQuery('');
              onResetCategoryFilter();
            }}
            className="mt-4 text-xs font-bold text-indigo-600 hover:underline hover:text-indigo-500"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredEvents.map((event) => {
            const rStatus = getRegistrationStatus(event.id);
            const isFull = event.registeredCount >= event.maxCapacity;

            return (
              <div 
                key={event.id}
                id={`event-card-${event.id}`}
                className="group bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                <div className="relative h-56 overflow-hidden">
                  <img 
                    src={event.image || 'https://lh3.googleusercontent.com/aida-public/AB6AXuBCpAoMdVFsHG2VceQ4IDbO91OF1hmm59JWLtWE-gjGxo9QXEJ-Dqp2qT4Giys-ryMg5vRTgivAQSn4Ted6-_13vM6WVR6LLJqx6RB7os0qQp7_tuJYTTXQi_NKnZiO6J5Nr5p8Ycj0ezQoWBq_dt8VnN7F1JT0yjms2S5jdhm7XEQTYBEpnAwKShVCIwf0QmxN9uuuMZdAAcqHDmfqGXYyRQXuwBiYMIO5Hm2hTBXPVUGfZr4ujgpkpA0V-5-gi7AFPaHmiTjjY0M'} 
                    alt={event.name} 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {/* Category Chip */}
                  <div className={`absolute top-4 left-4 px-3 py-1 rounded-full text-[10px] font-bold tracking-wide shadow-sm border ${getCategoryTheme(event.type)}`}>
                    {event.type}
                  </div>

                  {/* Live Status Tag */}
                  {event.isLive && (
                    <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-red-600 text-white text-[10px] font-bold tracking-wide shadow-sm animate-pulse flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-white" />
                      LIVE
                    </div>
                  )}

                  {/* Share button overlay */}
                  <button 
                    onClick={(e) => handleShareClick(e, event)}
                    className="absolute bottom-4 right-4 p-2.5 rounded-full bg-white/80 hover:bg-white text-gray-750 hover:text-indigo-600 shadow-sm backdrop-blur-sm transition-all focus:outline-none"
                    title="Share Event details"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="p-6 flex-grow flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 group-hover:text-indigo-600 transition-colors line-clamp-1 mb-1">
                      {event.name}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-4">
                      <MapPin className="w-3.5 h-3.5 text-gray-400" />
                      <span>{event.location}</span>
                    </div>
                  </div>

                  <div>
                    {/* Capacity Progress Bar */}
                    <div className="flex justify-between items-end mb-1 text-xs">
                      <span className="text-gray-400 font-medium">
                        {event.price === 0 ? 'Free (Capacity Limit)' : 'Registration Capacity'}
                      </span>
                      <span className="font-bold text-indigo-600">
                        {event.registeredCount} / {event.maxCapacity}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded-full mb-5 overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-300 ${isFull ? 'bg-red-500' : 'bg-indigo-600'}`}
                        style={{ width: `${Math.min(100, (event.registeredCount / event.maxCapacity) * 100)}%` }}
                      />
                    </div>

                    {/* Button Grid Row mapping screens */}
                    <div className="grid grid-cols-2 gap-2.5">
                      <button 
                        onClick={() => setSelectedEventId(event.id)}
                        className="px-4 py-3 rounded-xl border border-indigo-100 hover:border-indigo-200 text-indigo-600 hover:bg-indigo-50/20 text-xs font-bold transition-all focus:outline-none"
                      >
                        View Details
                      </button>
                      
                      <button 
                        onClick={() => handleRegisterClick(event.id)}
                        disabled={isFull && !rStatus}
                        className={`px-4 py-3 rounded-xl text-xs font-bold transition-all shadow-sm focus:outline-none ${
                          rStatus
                            ? 'bg-rose-50 text-rose-700 hover:bg-rose-100/50 border border-rose-100'
                            : isFull 
                              ? 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none'
                              : 'bg-indigo-600 text-white hover:bg-indigo-500'
                        }`}
                      >
                        {rStatus ? 'Cancel RSVP' : isFull ? 'Sold Out' : 'Register Now'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Past Event results placeholder card */}
          <div className="flex flex-col items-center justify-center p-8 bg-indigo-50/30 border-2 border-dashed border-indigo-100 rounded-[2rem] text-center">
            <Award className="w-12 h-12 text-indigo-400 mb-3" />
            <h3 className="text-sm font-bold text-gray-900 mb-1">Looking for more?</h3>
            <p className="text-gray-400 text-xs max-w-xs mb-4">View historic gatherings and platform-wide records in the user or admin overview sections.</p>
            <button 
              onClick={() => {
                setActiveTab('all');
                setSearchQuery('');
                onResetCategoryFilter();
                setSuccessToast("Simulating loading archived history...");
              }}
              className="text-indigo-600 text-xs font-bold hover:underline"
            >
              See past events
            </button>
          </div>
        </section>
      )}

      {/* View Event Details Modal Overlay */}
      {selectedEventId && activeEvent && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] shadow-2xl border border-slate-100 w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col animate-fade-in-up">
            {/* Modal Header banner */}
            <div className="relative h-60 min-h-60 overflow-hidden">
              <img 
                src={activeEvent.image} 
                alt={activeEvent.name} 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <button 
                onClick={() => setSelectedEventId(null)}
                className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center rounded-full bg-white/90 hover:bg-white text-gray-800 font-bold hover:scale-105 transition-all focus:outline-none"
                title="Close"
              >
                ✕
              </button>
              
              <div className="absolute bottom-5 left-6 right-6 text-white">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border mr-2 ${getCategoryTheme(activeEvent.type)}`}>
                  {activeEvent.type}
                </span>
                <h2 className="text-2xl font-extrabold text-white mt-2 leading-tight">
                  {activeEvent.name}
                </h2>
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="p-6 md:p-8 overflow-y-auto space-y-6">
              <div>
                <h3 className="text-xs font-bold uppercase text-indigo-600 tracking-wider mb-2">About The Event Entry</h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {activeEvent.description || 'No description provided for this specific event listing. Reach out to the contact details provided below for agenda insights.'}
                </p>
              </div>

              {/* Grid with metadata details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                <div className="flex gap-3">
                  <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600 h-fit">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-800">Date & Timing</h4>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Start: {new Date(activeEvent.startDate).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                    </p>
                    <p className="text-xs text-gray-500">
                      End: {new Date(activeEvent.endDate).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600 h-fit">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-800">Venue & City</h4>
                    <p className="text-xs text-gray-500 mt-0.5 font-semibold">{activeEvent.location}</p>
                    <p className="text-[11px] text-gray-400 leading-snug">{activeEvent.address}</p>
                  </div>
                </div>
              </div>

              {/* Contact point details */}
              <div className="border-t border-gray-100 pt-5 flex flex-col sm:flex-row justify-between gap-4">
                <div className="space-y-1">
                  <h4 className="text-xs font-semibold text-gray-700">Contact Event Host</h4>
                  <div className="flex flex-col gap-1 text-xs text-gray-500">
                    <div className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-gray-400" />
                      <span>{activeEvent.contactEmail}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-gray-400" />
                      <span>{activeEvent.contactPhone}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right sm:self-end">
                  <span className="text-xs text-gray-400 block font-medium">Ticket Price Tag</span>
                  <span className="text-lg font-bold text-slate-900 mt-0.5 block">
                    {activeEvent.price === 0 ? 'FREE Entry' : `₹ ${activeEvent.price.toLocaleString()}`}
                  </span>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="p-5 md:px-8 border-t border-gray-150/80 bg-gray-50/50 flex items-center justify-between gap-4">
              <span className="text-xs text-gray-400">
                Capacity filling check: <strong className="font-semibold text-indigo-600">{activeEvent.registeredCount} out of {activeEvent.maxCapacity}</strong> spaces allocated
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedEventId(null)}
                  className="px-5 py-2.5 rounded-xl border border-gray-200 hover:bg-white text-gray-600 hover:text-gray-800 text-xs font-bold transition-all focus:outline-none"
                >
                  Cancel view
                </button>
                <button
                  onClick={() => {
                    handleRegisterClick(activeEvent.id);
                  }}
                  className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md focus:outline-none ${
                    getRegistrationStatus(activeEvent.id)
                      ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-900/10'
                      : activeEvent.registeredCount >= activeEvent.maxCapacity 
                        ? 'bg-gray-200 text-gray-500 cursor-not-allowed shadow-none'
                        : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-900/10'
                  }`}
                  disabled={activeEvent.registeredCount >= activeEvent.maxCapacity && !getRegistrationStatus(activeEvent.id)}
                >
                  {getRegistrationStatus(activeEvent.id) ? 'Abandon RSVP' : activeEvent.registeredCount >= activeEvent.maxCapacity ? 'Event Full' : 'Secure Ticket Now'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
