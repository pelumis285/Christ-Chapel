import React, { useState } from 'react';
import { useChurch } from '../../context/ChurchContext';
import type { Announcement } from '../../types';
import { Video, Calendar, MapPin, Sparkles, BookOpen, Clock, Heart, Award, FileText, X } from 'lucide-react';

interface HomeProps {
  onNavigate: (page: string) => void;
}

export const Homepage: React.FC<HomeProps> = ({ onNavigate }) => {
  const { announcements, serviceSchedule, pastorPosts, albums, livestream, branding, theme, todaysHymn, prayerRequests, testimonies } = useChurch();
  const [isHymnOpen, setIsHymnOpen] = useState(false);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);

  const featuredAnnouncements = announcements.slice(0, 4);
  const featuredServiceSchedule = serviceSchedule.slice(0, 2);
  const devotionalPosts = pastorPosts.filter((post) => post.type !== 'instagram_video');
  const dailyVerse = devotionalPosts.find(p => p.type === 'verse') || devotionalPosts[0];
  const featuredPrayerPoints = prayerRequests.slice(0, 2);
  const featuredTestimonies = testimonies.slice(0, 2);

  return (
    <div className="space-y-12 pb-16">
      {/* Hero Header Banner */}
      <div
        className="relative py-20 px-6 md:px-12 text-center flex flex-col items-center justify-center overflow-hidden min-h-[450px]"
        style={{
          background: `linear-gradient(135deg, ${theme.heroFrom}, ${theme.heroVia}, ${theme.heroTo})`,
          color: theme.heroText,
        }}
      >
        {/* Background effect */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-200 via-indigo-600 to-slate-900 mix-blend-color-dodge"></div>

        <div className="relative max-w-3xl space-y-6">
          <span
            className="font-bold text-xs uppercase tracking-widest px-4 py-1.5 rounded-full inline-flex items-center gap-2"
            style={{
              backgroundColor: `${theme.secondaryButton}`,
              border: `1px solid ${theme.navAccent}`,
              color: theme.heroText,
            }}
          >
            <Sparkles className="w-3.5 h-3.5" /> {branding.heroBadge}
          </span>
          <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight">
            {branding.heroTitle}
          </h1>
          <p className="text-lg max-w-2xl mx-auto" style={{ color: theme.heroText }}>
            {branding.heroSubtitle}
          </p>

          <div className="pt-4 flex flex-wrap justify-center gap-4">
            <button
              onClick={() => onNavigate('live')}
              className="flex items-center gap-2 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white font-black py-3.5 px-8 rounded-xl shadow-xl hover:scale-105 transition-all"
              style={{ background: theme.primaryButton, color: theme.primaryButtonText }}
            >
              <Video className="w-5 h-5" /> Watch Live Now {livestream.isLive && "🔴"}
            </button>
            <button
              onClick={() => onNavigate('bible')}
              className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold py-3.5 px-8 rounded-xl transition-all"
              style={{
                backgroundColor: theme.secondaryButton,
                color: theme.secondaryButtonText,
                borderColor: theme.navAccent,
              }}
            >
              <BookOpen className="w-5 h-5" /> Open Bible
            </button>
            <button
              onClick={() => setIsHymnOpen(true)}
              className="flex items-center gap-3 bg-amber-400/10 hover:bg-amber-400/20 text-white border border-amber-300/30 font-bold py-3.5 px-5 rounded-xl transition-all text-left"
              style={{
                backgroundColor: theme.secondaryButton,
                color: theme.secondaryButtonText,
                borderColor: theme.navAccent,
              }}
            >
              <FileText className="w-5 h-5 shrink-0" style={{ color: theme.secondaryButtonText }} />
              <span className="flex flex-col items-start">
                <span className="text-xs uppercase tracking-wider" style={{ color: theme.secondaryButtonText }}>Today&apos;s Hymn</span>
                <span className="text-sm">{todaysHymn.title}</span>
              </span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 md:px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Daily Devotional Section */}
        {dailyVerse && (
          <div className="md:col-span-2 bg-gradient-to-br from-amber-50 to-amber-100/50 border border-amber-100 rounded-3xl p-6 md:p-8 flex flex-col justify-between relative overflow-hidden shadow-sm">
            <div className="absolute right-[-10px] top-[-10px] text-amber-200/40 transform scale-150 select-none">
              <Award className="w-40 h-40" />
            </div>
            <div>
              <span className="text-xs uppercase font-black text-amber-600 tracking-wider flex items-center gap-2 mb-3">
                <Heart className="w-4 h-4 text-amber-500 fill-amber-500/20" /> Pastor's Daily Devotional
              </span>
              <h3 className="text-xl md:text-2xl font-bold text-slate-800 mb-4">"{dailyVerse.content}"</h3>
              {dailyVerse.reference && (
                <span className="block text-slate-500 font-bold text-sm">— {dailyVerse.reference}</span>
              )}
            </div>
            <button
              onClick={() => onNavigate('pastor')}
              className="mt-6 text-sm font-bold text-amber-700 hover:text-amber-800 flex items-center gap-2"
              style={{ color: theme.navAccent }}
            >
              Read more insights &rarr;
            </button>
          </div>
        )}

        {/* Next Service Times Card */}
        <div className="bg-white border border-slate-100 shadow-sm rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2 border-b pb-3 mb-4">
              <Clock className="w-5 h-5 text-indigo-600" /> Service Schedule
            </h3>
            <ul className="space-y-4">
              {featuredServiceSchedule.length > 0 ? (
                featuredServiceSchedule.map((item) => (
                  <li key={item.id} className="flex justify-between items-start">
                    <div>
                      <span className="block font-bold text-slate-700 text-sm">{item.title}</span>
                      {item.subtitle && <span className="text-xs text-slate-400">{item.subtitle}</span>}
                    </div>
                    <span className="text-xs font-bold bg-indigo-50 text-indigo-700 px-2 py-1 rounded">{item.time}</span>
                  </li>
                ))
              ) : (
                <li className="text-sm text-slate-400">Service times will appear here once updated.</li>
              )}
            </ul>
          </div>
          <button
            onClick={() => onNavigate('contact')}
            className="mt-6 text-xs text-center font-bold text-indigo-600 hover:underline flex items-center justify-center gap-1"
          >
            <MapPin className="w-3.5 h-3.5" /> View location map & directions
          </button>
        </div>
      </div>

      {/* Announcements */}
      <div className="max-w-6xl mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Calendar className="w-6 h-6 text-indigo-600" /> Weekly Announcements
          </h2>
          <button onClick={() => onNavigate('contact')} className="text-sm font-bold text-indigo-600 hover:underline">
            View Church Info
          </button>
        </div>

        {featuredAnnouncements.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {featuredAnnouncements.map((announcement) => (
              <div key={announcement.id} className="bg-slate-50 border border-slate-200/60 rounded-2xl relative overflow-hidden">
                {announcement.imageUrl && (
                  <button
                    type="button"
                    onClick={() => setSelectedAnnouncement(announcement)}
                    className="block w-full text-left"
                    aria-label={`Open flyer for ${announcement.title}`}
                  >
                    <img
                      src={announcement.imageUrl}
                      alt={announcement.title}
                      className="h-56 w-full object-cover bg-white"
                    />
                  </button>
                )}
                <div className="p-5">
                  <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">{announcement.date}</span>
                  <h4 className="text-lg font-bold text-slate-800 mt-2">{announcement.title}</h4>
                  <p className="text-slate-600 mt-2 text-sm leading-relaxed">{announcement.content}</p>
                  {announcement.imageUrl && (
                    <button
                      type="button"
                      onClick={() => setSelectedAnnouncement(announcement)}
                      className="mt-4 inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-white px-4 py-2 text-sm font-bold text-indigo-600 hover:bg-indigo-50 transition-colors"
                    >
                      Open Flyer
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-sm text-slate-400 py-6">Check back for program schedules</p>
        )}
      </div>

      {/* Community Updates */}
      <div className="max-w-6xl mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-emerald-100 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <Heart className="w-5 h-5 text-emerald-600" /> Public Prayer Points
              </h2>
              <p className="text-xs text-slate-400 mt-1">Confidential requests stay private. Public ones are shared here for the church family.</p>
            </div>
          </div>

          <div className="space-y-3">
            {featuredPrayerPoints.length > 0 ? (
              featuredPrayerPoints.map((prayer) => (
                <div key={prayer.id} className="rounded-2xl bg-emerald-50/70 border border-emerald-100 p-4">
                  <div className="flex items-center justify-between gap-3 text-xs text-emerald-800 mb-2">
                    <span className="font-bold">{prayer.name}</span>
                    <span>{prayer.date}</span>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">{prayer.request}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400 py-6 text-center">Public prayer points will appear here as they are shared.</p>
            )}
          </div>
        </div>

        <div className="bg-white border border-indigo-100 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <Award className="w-5 h-5 text-indigo-600" /> Approved Testimonies
              </h2>
              <p className="text-xs text-slate-400 mt-1">Fresh stories of answered prayers and transformed lives.</p>
            </div>
          </div>

          <div className="space-y-3">
            {featuredTestimonies.length > 0 ? (
              featuredTestimonies.map((testimony) => (
                <div key={testimony.id} className="rounded-2xl bg-indigo-50/70 border border-indigo-100 p-4">
                  <div className="flex items-center justify-between gap-3 text-xs text-indigo-800 mb-2">
                    <span className="font-bold">{testimony.name}</span>
                    <span>{testimony.date}</span>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">"{testimony.content}"</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400 py-6 text-center">Approved testimonies will appear here after review.</p>
            )}
          </div>
        </div>
      </div>

      {/* Small Photo Preview */}
      {albums.length > 0 && (
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-800">Recent Church Albums</h2>
            <button onClick={() => onNavigate('gallery')} className="text-sm font-bold text-indigo-600 hover:underline">
              See Gallery
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {albums[0]?.photos.slice(0, 3).map((pic, idx) => (
              <div key={idx} className="h-40 overflow-hidden rounded-xl bg-slate-100 border">
                <img src={pic} alt="Moments" className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform" onClick={() => onNavigate('gallery')} />
              </div>
            ))}
          </div>
        </div>
      )}

      {isHymnOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm px-4 py-6 md:py-8 flex items-center justify-center">
          <div className="w-full max-w-2xl max-h-[calc(100vh-3rem)] md:max-h-[calc(100vh-4rem)] bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col">
            <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-100">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.2em] text-amber-600">Today&apos;s Hymn</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-1">{todaysHymn.title}</h3>
                {todaysHymn.reference && <p className="text-sm text-slate-500 mt-1">{todaysHymn.reference}</p>}
              </div>
              <button
                onClick={() => setIsHymnOpen(false)}
                className="rounded-full border border-slate-200 p-2 text-slate-500 hover:text-slate-900 hover:border-slate-300 transition-colors"
                aria-label="Close today's hymn"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="px-6 py-5 space-y-4 overflow-y-auto overscroll-contain">
              {todaysHymn.summary && (
                <p className="text-sm font-medium text-amber-700 bg-amber-50 border border-amber-100 rounded-2xl px-4 py-3">
                  {todaysHymn.summary}
                </p>
              )}
              <div className="text-sm leading-7 text-slate-700 whitespace-pre-line">{todaysHymn.content}</div>
              {(todaysHymn.updatedBy || todaysHymn.updatedAt) && (
                <p className="text-xs text-slate-400 pt-2 border-t border-slate-100">
                  Updated
                  {todaysHymn.updatedBy ? ` by ${todaysHymn.updatedBy}` : ""}
                  {todaysHymn.updatedAt ? ` on ${todaysHymn.updatedAt}` : ""}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {selectedAnnouncement?.imageUrl && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm px-4 py-6 md:py-8 flex items-center justify-center">
          <div className="w-full max-w-4xl max-h-[calc(100vh-3rem)] md:max-h-[calc(100vh-4rem)] bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col">
            <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-100">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.2em] text-indigo-600">Announcement Flyer</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-1">{selectedAnnouncement.title}</h3>
                <p className="text-sm text-slate-500 mt-1">{selectedAnnouncement.date}</p>
              </div>
              <button
                onClick={() => setSelectedAnnouncement(null)}
                className="rounded-full border border-slate-200 p-2 text-slate-500 hover:text-slate-900 hover:border-slate-300 transition-colors"
                aria-label="Close announcement flyer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-6 py-5 space-y-4 overflow-y-auto overscroll-contain">
              <img
                src={selectedAnnouncement.imageUrl}
                alt={selectedAnnouncement.title}
                className="w-full rounded-2xl border border-slate-200 bg-white object-contain max-h-[70vh]"
              />
              <p className="text-sm text-slate-600 leading-relaxed">{selectedAnnouncement.content}</p>
              <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-100">
                <a
                  href={selectedAnnouncement.imageUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700 transition-colors"
                >
                  Open In New Tab
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedAnnouncement(null)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Close Flyer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default Homepage;
