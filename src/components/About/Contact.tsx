import React, { useState } from 'react';
import { useChurch } from '../../context/ChurchContext';
import { Mail, Phone, MapPin, Send, MessageCircle, Heart, User } from 'lucide-react';

export const Contact: React.FC = () => {
  const { submitPrayerRequest, submitTestimony, prayerRequests, testimonies, branding, theme, error, clearError, isSaving } = useChurch();

  // Prayer
  const [prName, setPrName] = useState('');
  const [prEmail, setPrEmail] = useState('');
  const [prRequest, setPrRequest] = useState('');
  const [prPrivate, setPrPrivate] = useState(false);
  const [prSent, setPrSent] = useState(false);

  // Testimony
  const [testName, setTestName] = useState('');
  const [testContent, setTestContent] = useState('');
  const [testSent, setTestSent] = useState(false);

  const handlePrayerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prRequest.trim()) return;
    clearError();
    try {
      await submitPrayerRequest(prName || 'Anonymous', prEmail, prRequest, prPrivate);
    } catch {
      return;
    }
    setPrName('');
    setPrEmail('');
    setPrRequest('');
    setPrPrivate(false);
    setPrSent(true);
    setTimeout(() => setPrSent(false), 3000);
  };

  const handleTestimonySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testContent.trim()) return;
    clearError();
    try {
      await submitTestimony(testName || 'Anonymous', testContent);
    } catch {
      return;
    }
    setTestName('');
    setTestContent('');
    setTestSent(true);
    setTimeout(() => setTestSent(false), 3000);
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="flex items-center gap-3 mb-8 border-b pb-4">
        <MapPin className="w-8 h-8" style={{ color: theme.navAccent }} />
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Visit & Connect</h2>
          <p className="text-sm text-slate-500 font-medium">Find our location and submit communication alerts</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
        {/* Contacts & Information */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm space-y-4">
            <h3 className="font-bold text-slate-800 border-b pb-2">Church Office</h3>
            <div className="flex items-start gap-3 text-slate-600">
              <MapPin className="w-5 h-5 mt-0.5 flex-shrink-0" style={{ color: theme.navAccent }} />
              <p className="text-sm">
                <strong>{branding.addressLine1}</strong><br />
                {branding.addressLine2}
              </p>
            </div>
            <div className="flex items-center gap-3 text-slate-600">
              <Phone className="w-5 h-5 flex-shrink-0" style={{ color: theme.navAccent }} />
              <p className="text-sm font-semibold">{branding.primaryPhone}</p>
            </div>
            <div className="flex items-center gap-3 text-slate-600">
              <Mail className="w-5 h-5 flex-shrink-0" style={{ color: theme.navAccent }} />
              <p className="text-sm font-semibold">{branding.primaryEmail}</p>
            </div>
          </div>

          {/* Interactive Forms */}
          {/* Prayer requests */}
          <div className="bg-emerald-50/50 border border-emerald-100 p-6 rounded-2xl shadow-sm">
            <h3 className="font-bold text-emerald-800 flex items-center gap-2 mb-4">
              <Heart className="w-5 h-5 text-emerald-600" /> Submit Prayer Request
            </h3>
            <form onSubmit={handlePrayerSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Your Name (Optional)"
                  value={prName}
                  onChange={(e) => setPrName(e.target.value)}
                  className="p-2 border rounded-xl text-sm bg-white"
                />
                <input
                  type="email"
                  placeholder="Your Email"
                  value={prEmail}
                  onChange={(e) => setPrEmail(e.target.value)}
                  className="p-2 border rounded-xl text-sm bg-white"
                />
              </div>
              <textarea
                placeholder="What can we pray for with you?"
                value={prRequest}
                onChange={(e) => setPrRequest(e.target.value)}
                className="w-full p-2 border rounded-xl text-sm bg-white h-24 resize-none"
                required
              />
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={prPrivate}
                  onChange={(e) => setPrPrivate(e.target.checked)}
                  className="w-4 h-4"
                  id="privatePray"
                />
                <label htmlFor="privatePray" className="text-xs text-slate-500 font-medium cursor-pointer select-none">
                  Keep this confidential (Pastors only)
                </label>
              </div>
              <button
                type="submit"
                disabled={isSaving}
                className="w-full text-white font-bold py-2 rounded-xl text-sm flex items-center justify-center gap-2"
                style={{ backgroundColor: theme.primaryButton, color: theme.primaryButtonText }}
              >
                <Send className="w-4 h-4" /> Send Request
              </button>
              {prSent && <p className="text-xs text-emerald-700 font-bold text-center">Prayer submitted directly!</p>}
              {error && <p className="text-xs text-red-600 font-bold text-center">{error}</p>}
            </form>
          </div>
        </div>

        {/* Testimony section */}
        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm space-y-6">
          <div>
            <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-2">
              <MessageCircle className="w-5 h-5 text-indigo-600" /> Share a Testimony
            </h3>
            <p className="text-xs text-slate-400 font-medium">Let us know what great deeds God is performing for your family.</p>
          </div>

          <form onSubmit={handleTestimonySubmit} className="space-y-3">
            <div className="flex items-center border rounded-xl px-3 bg-slate-50">
              <User className="w-4 h-4 text-slate-400 mr-2" />
              <input
                type="text"
                placeholder="Name"
                value={testName}
                onChange={(e) => setTestName(e.target.value)}
                className="w-full bg-transparent p-2 text-sm focus:outline-none"
              />
            </div>
            <textarea
              placeholder="Tell your story..."
              value={testContent}
              onChange={(e) => setTestContent(e.target.value)}
              className="w-full p-3 border rounded-xl text-sm bg-slate-50 h-28 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-400"
              required
            />
            <button
              type="submit"
              disabled={isSaving}
              className="w-full font-bold py-2 rounded-xl text-sm flex items-center justify-center gap-2"
              style={{ backgroundColor: theme.navAccent, color: theme.primaryButtonText }}
            >
              Share Testimony
            </button>
            {testSent && <p className="text-xs text-indigo-600 font-bold text-center">Testimony received. Thank you!</p>}
            {error && <p className="text-xs text-red-600 font-bold text-center">{error}</p>}
          </form>

          <div className="border border-slate-100 rounded-2xl h-52 overflow-hidden relative bg-slate-100 shadow-sm">
            {branding.contactMapImageUrl ? (
              <>
                <img
                  src={branding.contactMapImageUrl}
                  alt={`${branding.siteName} contact invitation`}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/30 to-transparent"></div>
                <div className="relative h-full flex flex-col items-start justify-end p-5 text-left">
                  <div
                    className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-white/15 backdrop-blur-sm"
                  >
                    <MapPin className="w-5 h-5 text-white" />
                  </div>
                  <p className="font-bold text-white text-base">Ready for in-person community? Join us!</p>
                  <p className="text-white/80 text-xs mt-1">
                    Visit us at {branding.addressLine1} and worship with the church family.
                  </p>
                </div>
              </>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center px-4">
                <MapPin className="w-8 h-8 mx-auto" style={{ color: theme.navAccent }} />
                <p className="font-bold text-slate-700 text-sm mt-2">Ready for in-person community? Join us!</p>
                <p className="text-slate-500 text-xs mt-1">Upload a contact section image from the admin branding panel to feature it here.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mt-12">
        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between gap-4 mb-4 border-b pb-3">
            <div>
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <Heart className="w-5 h-5 text-emerald-600" /> Community Prayer Wall
              </h3>
              <p className="text-xs text-slate-400 mt-1">Only non-confidential prayer requests appear here.</p>
            </div>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {prayerRequests.length > 0 ? (
              prayerRequests.slice(0, 6).map((prayer) => (
                <div key={prayer.id} className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
                  <div className="flex items-center justify-between gap-3 text-xs text-emerald-800 mb-2">
                    <span className="font-bold">{prayer.name}</span>
                    <span>{prayer.date}</span>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">{prayer.request}</p>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-400">
                Public prayer requests will appear here as the community shares them.
              </div>
            )}
          </div>
        </div>

        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between gap-4 mb-4 border-b pb-3">
            <div>
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-indigo-600" /> Approved Testimonies
              </h3>
              <p className="text-xs text-slate-400 mt-1">Celebrating what God is doing in our church family.</p>
            </div>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {testimonies.length > 0 ? (
              testimonies.slice(0, 6).map((testimony) => (
                <div key={testimony.id} className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">
                  <div className="flex items-center justify-between gap-3 text-xs text-indigo-800 mb-2">
                    <span className="font-bold">{testimony.name}</span>
                    <span>{testimony.date}</span>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">"{testimony.content}"</p>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-400">
                Approved testimonies will appear here after a pastor or admin reviews them.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default Contact;
