import React, { useState } from 'react';
import { UploadCloud, Image as ImageIcon, MapPin, DollarSign, Calendar, Sparkles, AlertCircle } from 'lucide-react';
import { Event, ViewType } from '../types';

interface CreateEventViewProps {
  onAddEvent: (newEvent: Omit<Event, 'id'>) => void;
  onNavigate: (view: ViewType) => void;
}

const PRESET_BANNERS = [
  {
    name: 'Tech & Business',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBCpAoMdVFsHG2VceQ4IDbO91OF1hmm59JWLtWE-gjGxo9QXEJ-Dqp2qT4Giys-ryMg5vRTgivAQSn4Ted6-_13vM6WVR6LLJqx6RB7os0qQp7_tuJYTTXQi_NKnZiO6J5Nr5p8Ycj0ezQoWBq_dt8VnN7F1JT0yjms2S5jdhm7XEQTYBEpnAwKShVCIwf0QmxN9uuuMZdAAcqHDmfqGXYyRQXuwBiYMIO5Hm2hTBXPVUGfZr4ujgpkpA0V-5-gi7AFPaHmiTjjY0M',
  },
  {
    name: 'Music & Concerts',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB_RU7beB6esfy3sCKzq35Kp8Mxy2WY2axJgM74uc7_r9RbaDHiHTCYQO7Vzps2L49JPJyupWlsGv-6IrA5KRArMSMGACJdQuuyZ127zAOdYi6zyNcsbtKR19WEibIFVIHi2EWjUyckXBP_XTjjZF2t6j2i8eU3tbGe7Yahfe7GaXmVAEpKSIT5pUl7ITRm_ZhI75kKMHpImQUv9gt17gTk1180l9AhCRyeK_cvMuhsDhOUxfgDGESibN3yeYcdvulbH-0WAHdGuxQ',
  },
  {
    name: 'Networking & Corporate',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDZg0n2BQr1Z1dJ-4DwQ7tiuSx8ZriLl66zVN4da1SylPcdEQNu0cA1USFdFDrC4xhz5ptTHJg7GTGEtowjtf2ndtZm067XH9s5BTiriCCLX55e0OhfNdUy_xvlu5lgrT8AK1x-0tkBFQGZRy9wUTYuNVJ_5L_OJ__cHVyPzM8DERdd91RkwL87FUdWz1eCg-Kv2R5FBhPaS1rR52YE3jQCyQKzdPfNWgOGks387w2jeYk-t4H2AcP3d3ko_VNsyCGTPZD1qzUmel8',
  },
  {
    name: 'Cultural & Community',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuADBgElIyUjijbe23fjekbukhUpxySWFGpeTuvGDitK24RNAHdVCYZPxNwGT2UazL-xo61kqIOyrtEynlhb8kL7ydCW06d44xZ4ojI3C4uzHkBcbrKIh1WX6P6Qsy7fkf6gW2J64xB8edpXw9s_61Nwt9XyXIjj1_GMg0dXB8JWtYedghBuaLEriVt_K8mkQHCeQB_tmsDZX5OghvzXwhb58B7-7yaK6p60PRuRqO87Dxm9CNiY-J82X9xDlMsHKtj5iFAEPMThDZs',
  },
  {
    name: 'Learning & Workshop Space',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDB24EVFOA44guzPXRVAL51Z4kKm-3wg8JKXlOMC2zbS1jEY78GSrceHjuWzZiRrsg0OR2rI5xZOBtroesTOfnSr_eLzSN-jTJd-WKZ01Cy75lmcs819UPkN35OZGkSFFUEObTwkNyvPrRY2R9LehVjvw7_iOjRsbaHqHZ6pu-E7ZcHJ8a40aFRV8-W1CvB1zy1Mw2bhM6afpXGM0ry8YvVeCjKlYkQKJOuNh1lzsgjEHfnwrU-TwfqCNCH6qq4-UQtFCl6gCZdsiE',
  }
];

export default function CreateEventView({ onAddEvent, onNavigate }: CreateEventViewProps) {
  // Event Form State values
  const [name, setName] = useState('');
  const [type, setType] = useState<Event['type']>('Tech & Business');
  const [location, setLocation] = useState('');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [maxCapacity, setMaxCapacity] = useState('100');
  const [price, setPrice] = useState('0');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  
  // Custom Banner logic (preset link selection + local image file load preview option)
  const [selectedBannerUrl, setSelectedBannerUrl] = useState(PRESET_BANNERS[0].url);
  const [customBannerPreview, setCustomBannerPreview] = useState<string | null>(null);
  
  const [formError, setFormError] = useState<string | null>(null);

  // File Upload base64 state handler
  const handleBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setCustomBannerPreview(reader.result);
          setSelectedBannerUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Dynamic validations
    if (!name.trim()) {
      setFormError('Please enter a descriptive event name.');
      return;
    }
    if (!location.trim()) {
      setFormError('Please input a target City/Location.');
      return;
    }
    if (!address.trim()) {
      setFormError('Please specify the full street address or workspace connection link.');
      return;
    }
    if (!description.trim()) {
      setFormError('Please describe your event for prospective attendees.');
      return;
    }
    if (!startDate) {
      setFormError('Start date/time is required.');
      return;
    }
    if (!endDate) {
      setFormError('End date/time is required.');
      return;
    }
    if (new Date(startDate) >= new Date(endDate)) {
      setFormError('Start Date must precede the End Date.');
      return;
    }

    const capacityNum = parseInt(maxCapacity, 10);
    if (isNaN(capacityNum) || capacityNum <= 0) {
      setFormError('Please specify a positive capacity limit.');
      return;
    }

    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || priceNum < 0) {
      setFormError('Pricing must be 0 or a positive numeric amount.');
      return;
    }

    if (!contactEmail.includes('@')) {
      setFormError('Please insert a valid support contact email address.');
      return;
    }

    // Call callback in state
    onAddEvent({
      name,
      type,
      location,
      address,
      description,
      startDate,
      endDate,
      maxCapacity: capacityNum,
      registeredCount: 0,
      price: priceNum,
      contactEmail,
      contactPhone: contactPhone || '+91 99999 88888',
      image: selectedBannerUrl
    });
  };

  return (
    <div className="max-w-3xl mx-auto py-6 px-4">
      {/* Form Header */}
      <div className="text-center mb-12">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight leading-none mb-2">Create Event</h1>
        <p className="text-sm text-gray-500 max-w-md mx-auto">Host your next big experience and manage RSVPs and logs seamlessly in one unified interface.</p>
      </div>

      <div className="bg-white rounded-[2rem] border border-gray-100 shadow-xl overflow-hidden p-8 md:p-10">
        <form onSubmit={handleCreateSubmit} className="space-y-6">
          
          {/* Form validations alerts */}
          {formError && (
            <div className="bg-red-50 border border-red-100 text-red-700 p-4 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-500 shadow-sm" />
              <span>{formError}</span>
            </div>
          )}

          {/* Banner Drop box */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block">Event Banner Imagery</label>
            
            <div className="relative group">
              <div className="w-full h-52 rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/50 flex flex-col items-center justify-center transition-all group-hover:border-indigo-400 group-hover:bg-indigo-50/10 cursor-pointer overflow-hidden">
                
                {selectedBannerUrl ? (
                  <div className="absolute inset-0 z-0">
                    <img 
                      src={selectedBannerUrl} 
                      alt="Banner Preview" 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-101 transition-transform" 
                    />
                    <div className="absolute inset-0 bg-slate-950/40 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <ImageIcon className="w-6 h-6 text-white" />
                      <span className="text-xs font-bold text-white">Upload different imagery</span>
                    </div>
                  </div>
                ) : null}

                <div className="flex flex-col items-center relative z-10 text-center p-3">
                  <UploadCloud className="w-10 h-10 text-gray-400 mb-2" />
                  <p className="text-slate-800 font-bold text-xs">Click to upload custom banner or drag & drop</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">Recommended: 1200x600px (Max 5MB limit). Preset is active.</p>
                </div>
              </div>
              <input 
                type="file" 
                accept="image/*"
                onChange={handleBannerUpload}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
            </div>

            {/* Premium preset switcher badges */}
            <div className="pt-2">
              <span className="text-[10px] text-gray-400 block font-semibold mb-2 uppercase tracking-wide">Or leverage our curated assets:</span>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_BANNERS.map((cur, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setCustomBannerPreview(null);
                      setSelectedBannerUrl(cur.url);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-wide transition-all border ${
                      selectedBannerUrl === cur.url 
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-gray-600 border-gray-100 hover:bg-gray-50'
                    }`}
                  >
                    {cur.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Row: Event Name & Event Type */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-gray-700 block uppercase tracking-wide">Event Name</label>
              <input 
                type="text" 
                placeholder="e.g. Annual Tech Summit 2024"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-gray-400"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-gray-700 block uppercase tracking-wide">Category / Typology</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as Event['type'])}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-800"
              >
                <option value="Tech & Business">Tech & Business</option>
                <option value="Entertainment">Entertainment</option>
                <option value="Networking">Networking</option>
                <option value="Culture">Culture</option>
                <option value="Learning">Learning</option>
                <option value="Corporate">Corporate</option>
                <option value="Wedding">Wedding</option>
                <option value="Birthday">Birthday</option>
                <option value="Conferences">Conferences</option>
                <option value="Workshops">Workshops</option>
                <option value="Concerts">Concerts</option>
              </select>
            </div>
          </div>

          {/* Row: Location & Venue Address */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-gray-700 block uppercase tracking-wide">Location (City / Remote)</label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input 
                  type="text" 
                  placeholder="e.g. Mumbai, India or Remote"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-gray-400"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-gray-700 block uppercase tracking-wide">Full Venue Address or Link</label>
              <input 
                type="text" 
                placeholder="e.g. 5th Avenue Suite, or Zoom Conference Link"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-gray-400"
              />
            </div>
          </div>

          {/* Description Textarea */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold text-gray-700 block uppercase tracking-wide">Brief Description</label>
            <textarea 
              rows={4}
              placeholder="Tell your target audience what the event is about, what they can expect, and key schedules..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-none placeholder:text-gray-400"
            />
          </div>

          {/* Row: Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-gray-700 block uppercase tracking-wide">Start Date & Time</label>
              <input 
                type="datetime-local" 
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-800"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-gray-700 block uppercase tracking-wide">End Date & Time</label>
              <input 
                type="datetime-local" 
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-800"
              />
            </div>
          </div>

          {/* Row: Capacity & Ticket Price */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-gray-700 block uppercase tracking-wide">Max Capacity Limit</label>
              <input 
                type="number" 
                min="1"
                placeholder="500"
                value={maxCapacity}
                onChange={(e) => setMaxCapacity(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-gray-400"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-gray-700 block uppercase tracking-wide">Ticket Admission Price (₹)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-gray-500 text-xs">₹</span>
                <input 
                  type="number" 
                  min="0"
                  placeholder="0 (Free RSVP)"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full pl-8 pr-4 py-3 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-gray-400"
                />
              </div>
            </div>
          </div>

          {/* Contact Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-gray-700 block uppercase tracking-wide">Host Contact Email</label>
              <input 
                type="email" 
                placeholder="support@eventpulse.com"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-gray-400"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-gray-700 block uppercase tracking-wide">Host Contact Phone</label>
              <input 
                type="tel" 
                placeholder="+91 98765 43210"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-gray-400"
              />
            </div>
          </div>

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-100 mt-6 pointer-events-auto">
            <button
              type="button"
              onClick={() => onNavigate('browse')}
              className="flex-1 px-6 py-3.5 border border-gray-200 text-gray-700 font-bold rounded-2xl text-xs hover:bg-gray-50 active:scale-95 transition-all text-center focus:outline-none"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl text-xs shadow-lg shadow-indigo-500/10 active:scale-95 transition-all text-center flex items-center justify-center gap-1.5 focus:outline-none"
            >
              <Sparkles className="w-4 h-4 fill-indigo-200 text-indigo-100" />
              Publish Event Listing
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
