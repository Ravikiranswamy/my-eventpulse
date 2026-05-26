import React, { useState } from 'react';
import { AlertTriangle, Copy, Check, ExternalLink, X, ShieldAlert, Globe, Server } from 'lucide-react';

interface FirebaseTroubleshootingGuideProps {
  authError: string | null;
  firestoreError: string | null;
  projectId: string;
  onClose: () => void;
}

export default function FirebaseTroubleshootingGuide({
  authError,
  firestoreError,
  projectId,
  onClose
}: FirebaseTroubleshootingGuideProps) {
  const [copied, setCopied] = useState(false);
  const [copiedDev, setCopiedDev] = useState(false);
  const [copiedPre, setCopiedPre] = useState(false);

  const currentHost = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
  const devHost = currentHost.includes('ais-pre-') ? currentHost.replace('ais-pre-', 'ais-dev-') : currentHost;
  const preHost = currentHost.includes('ais-dev-') ? currentHost.replace('ais-dev-', 'ais-pre-') : currentHost;

  const handleCopyHost = (host: string, type: 'dev' | 'pre') => {
    navigator.clipboard.writeText(host);
    if (type === 'dev') {
      setCopiedDev(true);
      setTimeout(() => setCopiedDev(false), 2000);
    } else {
      setCopiedPre(true);
      setTimeout(() => setCopiedPre(false), 2000);
    }
  };

  const handleCopyRules = () => {
    const rules = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    match /{document=**} {
      allow read, write: if false;
    }
    
    function isSignedIn() {
      return request.auth != null;
    }
    
    function isEmailVerified() {
      return isSignedIn() && (request.auth.token.email_verified == true);
    }
    
    function isValidId(id) {
      return id is string && id.size() <= 128 && id.matches('^[a-zA-Z0-9_\\\\-]+$');
    }
    
    function incoming() {
      return request.resource.data;
    }
    
    function existing() {
      return resource.data;
    }

    function isValidEvent(data) {
      return data.keys().hasAll(['id', 'name', 'description', 'type', 'location', 'address', 'image', 'startDate', 'endDate', 'maxCapacity', 'registeredCount', 'price', 'contactEmail', 'contactPhone', 'creatorId'])
        && (data.keys().size() == 15 || (data.keys().size() == 16 && data.keys().hasAll(['isLive'])))
        && data.id is string && data.id.size() <= 128
        && data.name is string && data.name.size() <= 150
        && data.description is string && data.description.size() <= 2000
        && data.type is string && data.type.size() <= 50
        && data.location is string && data.location.size() <= 150
        && data.address is string && data.address.size() <= 250
        && data.image is string && data.image.size() <= 500
        && data.startDate is string && data.startDate.size() <= 50
        && data.endDate is string && data.endDate.size() <= 50
        && data.maxCapacity is int && data.maxCapacity >= 0
        && data.registeredCount is int && data.registeredCount >= 0
        && data.price is int && data.price >= 0
        && data.contactEmail is string && data.contactEmail.size() <= 150
        && data.contactPhone is string && data.contactPhone.size() <= 50
        && data.creatorId is string && data.creatorId.size() <= 128;
    }

    function isValidRegistration(data) {
      return data.keys().hasAll(['id', 'eventId', 'userId', 'userName', 'userEmail', 'status', 'date'])
        && (data.keys().size() == 7 || (data.keys().size() == 8 && data.keys().hasAll(['rating'])))
        && data.id is string && data.id.size() <= 128
        && data.eventId is string && data.eventId.size() <= 128
        && data.userId is string && data.userId.size() <= 128
        && data.userName is string && data.userName.size() <= 150
        && data.userEmail is string && data.userEmail.size() <= 150
        && data.status is string && (data.status == 'Confirmed' || data.status == 'Waitlisted' || data.status == 'Cancelled')
        && data.date is string && data.date.size() <= 50
        && (!data.keys().hasAll(['rating']) || (data.rating is int && data.rating >= 1 && data.rating <= 5));
    }

    match /events/{eventId} {
      allow read: if true;
      
      allow create: if isEmailVerified()
        && isValidId(eventId)
        && isValidEvent(incoming())
        && incoming().creatorId == request.auth.uid
        && incoming().registeredCount == 0;
        
      allow update: if isEmailVerified()
        && isValidId(eventId)
        && isValidEvent(incoming())
        && (
          (incoming().creatorId == request.auth.uid 
           && incoming().creatorId == existing().creatorId 
           && incoming().id == existing().id
           && incoming().diff(existing()).affectedKeys().hasOnly(['name', 'description', 'type', 'location', 'address', 'image', 'startDate', 'endDate', 'maxCapacity', 'price', 'contactEmail', 'contactPhone', 'isLive']))
          ||
          (incoming().diff(existing()).affectedKeys().hasOnly(['registeredCount'])
           && incoming().creatorId == existing().creatorId
           && incoming().id == existing().id)
        );
        
      allow delete: if isEmailVerified()
        && isValidId(eventId)
        && existing().creatorId == request.auth.uid;
    }

    match /registrations/{registrationId} {
      allow list: if isEmailVerified()
        && (resource.data.userId == request.auth.uid || exists(/databases/\$(database)/documents/admins/\$(request.auth.uid)));
        
      allow get: if isEmailVerified()
        && isValidId(registrationId)
        && (resource.data.userId == request.auth.uid || exists(/databases/\$(database)/documents/admins/\$(request.auth.uid)));
        
      allow create: if isEmailVerified()
        && isValidId(registrationId)
        && isValidRegistration(incoming())
        && incoming().userId == request.auth.uid
        && exists(/databases/\$(database)/documents/events/\$(incoming().eventId));
        
      allow update: if isEmailVerified()
        && isValidId(registrationId)
        && isValidRegistration(incoming())
        && existing().userId == request.auth.uid
        && incoming().userId == existing().userId
        && incoming().eventId == existing().eventId
        && incoming().id == existing().id
        && (
          incoming().diff(existing()).affectedKeys().hasOnly(['rating'])
          ||
          incoming().diff(existing()).affectedKeys().hasOnly(['status'])
        );
        
      allow delete: if isEmailVerified()
        && isValidId(registrationId)
        && existing().userId == request.auth.uid;
    }
  }
}`;

    navigator.clipboard.writeText(rules);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const isUnauthorizedDomainError = authError?.includes('unauthorized-domain');
  const isInsufficientPermissionError = firestoreError?.includes('permission') || firestoreError?.includes('Permission') || firestoreError?.includes('insufficient');

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[200] flex items-center justify-center p-4 overflow-y-auto animate-fade-in" id="firebase-onboarding-wrapper">
      <div className="bg-white rounded-[2.5rem] w-full max-w-2xl border border-slate-100 shadow-2xl overflow-hidden flex flex-col hover:scale-[1.01] transition-transform duration-300">
        
        {/* Header decoration block */}
        <div className="bg-indigo-600 px-8 py-7 text-white flex justify-between items-center relative">
          <div className="absolute right-0 top-0 bottom-0 overflow-hidden opacity-10 pointer-events-none">
            <Server className="w-64 h-64 -mr-16 -mt-16 text-white" />
          </div>
          <div>
            <span className="text-xs bg-indigo-500 text-indigo-100 px-3 py-1 rounded-full font-bold uppercase tracking-wider mb-2 inline-block">Manual Custom Config REQUIRED</span>
            <h2 className="text-2xl font-extrabold tracking-tight">Connect Your Custom Firebase Console</h2>
          </div>
          <button 
            onClick={onClose}
            className="text-indigo-200 hover:text-white p-2 hover:bg-indigo-500 rounded-full transition-colors focus:outline-none"
            aria-label="Close Guide"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Diagnostic Scroll Board */}
        <div className="p-8 space-y-6 max-h-[650px] overflow-y-auto">
          
          <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4.5 flex gap-3 text-sm text-indigo-950">
            <AlertTriangle className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Why am I seeing this?</p>
              <p className="text-slate-600 mt-1 leading-relaxed">
                You updated <code className="bg-white px-1.5 py-0.5 border border-indigo-100/50 rounded font-mono text-xs">firebase-applet-config.json</code> to connect your custom Firebase project (<span className="font-semibold text-indigo-600">{projectId}</span>). 
                To secure client transactions and enable Google Auth, you must copy some settings into your <strong>Firebase Console</strong>.
              </p>
            </div>
          </div>

          {/* Section 1: Auth domain setting */}
          {isUnauthorizedDomainError && (
            <div className="border border-red-100 bg-red-50/20 rounded-2xl p-5 space-y-4" id="troubleshoot-auth">
              <div className="flex items-center gap-2.5 text-red-700">
                <Globe className="w-5 h-5" />
                <h3 className="font-extrabold text-base">Action 1: Key Domain Authorization</h3>
              </div>
              
              <p className="text-xs text-slate-500 leading-relaxed">
                Google Sign-In requires your current app hosting hostnames to be trusted in your Firebase credentials.
              </p>

              <div className="bg-white border border-red-100 rounded-xl p-3 space-y-2">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Hostnames to add:</span>
                <div className="space-y-1.5 font-mono text-[11px] font-bold text-slate-850">
                  <div className="flex justify-between items-center bg-slate-50/50 hover:bg-slate-50 p-2 rounded-lg border border-slate-100">
                    <span className="break-all pr-2">{devHost}</span>
                    <button
                      onClick={() => handleCopyHost(devHost, 'dev')}
                      className="text-[10px] text-white bg-indigo-600 hover:bg-indigo-700 font-bold flex items-center gap-1 px-2.5 py-1 rounded-md shrink-0 focus:outline-none transition-colors"
                    >
                      {copiedDev ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {copiedDev ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <div className="flex justify-between items-center bg-slate-50/50 hover:bg-slate-50 p-2 rounded-lg border border-slate-100">
                    <span className="break-all pr-2">{preHost}</span>
                    <button
                      onClick={() => handleCopyHost(preHost, 'pre')}
                      className="text-[10px] text-white bg-indigo-600 hover:bg-indigo-700 font-bold flex items-center gap-1 px-2.5 py-1 rounded-md shrink-0 focus:outline-none transition-colors"
                    >
                      {copiedPre ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {copiedPre ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="text-xs space-y-2">
                <p className="font-bold text-slate-800">Steps to authorize:</p>
                <ol className="list-decimal pl-4.5 space-y-1 text-slate-600">
                  <li>Open the <a href={`https://console.firebase.google.com/project/${projectId}/authentication/settings`} target="_blank" rel="noopener noreferrer" className="text-indigo-600 font-bold hover:underline inline-flex items-center gap-0.5">Firebase Auth Settings <ExternalLink className="w-3 h-3" /></a></li>
                  <li>Click on the <strong>Authorized domains</strong> accordion.</li>
                  <li>Click the <strong>Add Domain</strong> button.</li>
                  <li>Paste the first workspace domain and click add, then repeat for the second domain.</li>
                </ol>
              </div>
            </div>
          )}

          {/* Section 2: Firestore security rules */}
          {isInsufficientPermissionError && (
            <div className="border border-amber-100 bg-amber-50/20 rounded-2xl p-5 space-y-4" id="troubleshoot-firestore">
              <div className="flex items-center gap-2.5 text-amber-800">
                <ShieldAlert className="w-5 h-5" />
                <h3 className="font-extrabold text-base">Action 2: Firestore Security Rules Setup</h3>
              </div>
              
              <p className="text-xs text-slate-500 leading-relaxed">
                Your database is rejecting reads because zero-trust security rules haven't been applied yet.
              </p>

              <div className="text-xs space-y-2">
                <p className="font-bold text-slate-800">Steps to set up:</p>
                <ol className="list-decimal pl-4.5 space-y-1 text-slate-600">
                  <li>Open your <a href={`https://console.firebase.google.com/project/${projectId}/firestore/rules`} target="_blank" rel="noopener noreferrer" className="text-indigo-600 font-bold hover:underline inline-flex items-center gap-0.5">Firestore Rules Console <ExternalLink className="w-3 h-3" /></a></li>
                  <li>Click the **Copy Firestore Rules** button below to copy the complete secure rules template.</li>
                  <li>Select all current rules in your Firebase Console and paste these in.</li>
                  <li>Click the **Publish** button in the Console.</li>
                </ol>
              </div>

              <button
                onClick={handleCopyRules}
                className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl active:scale-95 transition-all focus:outline-none shadow-md shadow-amber-600/10"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copied Rules Securing Your Database!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy Secure Firestore Rules
                  </>
                )}
              </button>
            </div>
          )}

          {/* Non-specific config reminder */}
          {!isUnauthorizedDomainError && !isInsufficientPermissionError && (
            <div className="border border-indigo-100 bg-indigo-50/10 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2.5 text-indigo-900">
                <Globe className="w-5 h-5" />
                <h3 className="font-extrabold text-base">Configuration Checklists</h3>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                If credentials setup throws runtime errors, make sure domains are configured.
              </p>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <a 
                  href={`https://console.firebase.google.com/project/${projectId}/authentication/providers`} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="p-3 border border-slate-100 rounded-xl hover:border-indigo-100 hover:bg-indigo-50/20 transition-all font-bold text-slate-700 flex items-center justify-between"
                >
                  <span>1. Enable Google Sign-In</span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                </a>
                <a 
                  href={`https://console.firebase.google.com/project/${projectId}/firestore`} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="p-3 border border-slate-100 rounded-xl hover:border-indigo-100 hover:bg-indigo-50/20 transition-all font-bold text-slate-700 flex items-center justify-between"
                >
                  <span>2. Create Firestore DB</span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                </a>
              </div>
            </div>
          )}

        </div>

        {/* Footer info wrap */}
        <div className="bg-slate-50 border-t border-slate-100 px-8 py-5 flex items-center justify-between text-xs text-slate-500">
          <p>Connected Project: <strong className="text-slate-700 font-mono text-[11px]">{projectId}</strong></p>
          <button
            onClick={onClose}
            className="px-5 py-2 hover:bg-slate-200 bg-slate-100 text-slate-700 font-bold rounded-xl transition-colors focus:outline-none"
          >
            Acknowledge & Continue
          </button>
        </div>

      </div>
    </div>
  );
}
