import React from 'react';
import { useChurch } from '../../context/ChurchContext';
import { Video, Calendar, Clock, MessageCircle, AlertCircle } from 'lucide-react';

export const LivestreamViewer: React.FC = () => {
  const { livestream, serviceSchedule } = useChurch();
  const featuredSchedule = serviceSchedule.slice(0, 2);
  const extendedSchedule = serviceSchedule.slice(0, 4);

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="flex items-center gap-3 mb-8 border-b pb-4">
        <Video className="w-8 h-8 text-red-600" />
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Watch Live</h2>
          <p className="text-sm text-slate-500 font-medium">Join us for virtual fellowship anywhere in the world</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Livestream screen */}
        <div className="lg:col-span-2">
          {livestream.isLive ? (
            <div className="bg-slate-900 rounded-2xl overflow-hidden shadow-lg border border-slate-800">
              <div className="aspect-video w-full">
                <iframe
                  src={livestream.videoUrl}
                  title="Christ Chapel Livestream"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full"
                ></iframe>
              </div>
              <div className="p-4 bg-slate-950 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-3 w-3 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-600"></span>
                  </span>
                  <span className="text-sm font-bold text-white uppercase tracking-wider">Now Live</span>
                </div>
                <p className="text-sm text-slate-400">Join online and lift your spirits</p>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-12 flex flex-col items-center justify-center text-center">
              <div className="h-16 w-16 bg-slate-100 flex items-center justify-center rounded-full mb-4">
                <AlertCircle className="w-8 h-8 text-slate-400" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Service is Not Live Right Now</h3>
              <p className="text-slate-500 max-w-md">We will be streaming online for Sunday Worships, Mid-week prayers, and special conferences.</p>

              <div className="mt-8 p-4 bg-white border border-slate-100 shadow-sm rounded-xl max-w-sm w-full flex items-center justify-around">
                {featuredSchedule.length > 0 ? (
                  featuredSchedule.map((item, index) => (
                    <React.Fragment key={item.id}>
                      {index > 0 && <div className="h-8 w-px bg-slate-200"></div>}
                      <div className="text-center">
                        <span className="block font-bold text-slate-700">{item.title}</span>
                        <span className="text-xs text-slate-400">{item.time}</span>
                      </div>
                    </React.Fragment>
                  ))
                ) : (
                  <div className="text-center w-full">
                    <span className="block font-bold text-slate-700">Schedule pending</span>
                    <span className="text-xs text-slate-400">The church admin will update service times soon.</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Live Chat / Sidebar info */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h4 className="flex items-center gap-2 font-bold text-slate-800 border-b pb-3 mb-4">
              <MessageCircle className="w-5 h-5 text-indigo-600" /> Online Chat
            </h4>
            <div className="h-64 flex flex-col justify-between bg-slate-50 border rounded-xl p-4">
              <div className="space-y-3 overflow-y-auto max-h-52 pr-1 text-sm">
                <p><span className="font-bold text-indigo-600">Admin:</span> Welcome to Christ Chapel Live!</p>
                <p><span className="font-bold text-slate-700">Sister Sarah:</span> Blessed to join the stream!</p>
                <p><span className="font-bold text-slate-700">Brother Chris:</span> Amen. Praying for everyone today.</p>
              </div>
              <input
                type="text"
                placeholder="Chat disabled for viewers"
                disabled
                className="w-full text-xs px-3 py-2 border rounded-lg bg-slate-100 border-slate-200 cursor-not-allowed"
              />
            </div>
          </div>

          <div className="bg-indigo-900 text-white rounded-2xl p-6 relative overflow-hidden">
            <div className="absolute right-[-20px] top-[-20px] text-indigo-800 opacity-20 transform scale-150">
              <Clock className="w-32 h-32" />
            </div>
            <h4 className="font-bold text-lg mb-2 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-300" /> Upcoming Schedules
            </h4>
            <ul className="text-sm space-y-2 mt-4 text-indigo-100">
              {extendedSchedule.length > 0 ? (
                extendedSchedule.map((item) => (
                  <li key={item.id} className="flex justify-between border-b border-indigo-800 pb-2 last:border-0 last:pb-0 gap-3">
                    <div>
                      <span>{item.title}</span>
                      {item.subtitle && <span className="block text-xs text-indigo-200/70 mt-1">{item.subtitle}</span>}
                    </div>
                    <span className="font-semibold text-indigo-300 whitespace-nowrap">{item.time}</span>
                  </li>
                ))
              ) : (
                <li className="text-indigo-100/80">Upcoming schedules will be updated by the church office.</li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
export default LivestreamViewer;
