import React from 'react';
import { useChurch } from '../../context/ChurchContext';
import { Award, Feather, Bookmark, FileText, Calendar } from 'lucide-react';

export const PastorFeed: React.FC = () => {
  const { pastorPosts } = useChurch();
  const instagramPosts = pastorPosts.filter((post) => post.type === 'instagram_video' && post.url);
  const writtenPosts = pastorPosts.filter((post) => post.type !== 'instagram_video');

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="flex items-center gap-3 mb-8 border-b pb-4">
        <Feather className="w-8 h-8 text-amber-600" />
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Pastor's Desk</h2>
          <p className="text-sm text-slate-500 font-medium">Weekly teachings, declarations, and spiritual nourishment</p>
        </div>
      </div>

      <div className="space-y-8">
        {instagramPosts.length > 0 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-xl font-bold text-slate-800">Pastor on Instagram</h3>
              <p className="text-sm text-slate-500 mt-1">Recent reels and video encouragement shared from Instagram.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {instagramPosts.map((post) => (
                <div key={post.id} className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
                  <div className="aspect-[4/5] bg-slate-100">
                    <iframe
                      src={post.url}
                      title={post.title}
                      className="w-full h-full"
                      allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                      loading="lazy"
                    ></iframe>
                  </div>
                  <div className="p-5">
                    <p className="text-[10px] uppercase font-black tracking-wide text-pink-600">Instagram video</p>
                    <h4 className="text-lg font-bold text-slate-800 mt-2">{post.title}</h4>
                    {post.content && <p className="text-sm text-slate-600 leading-relaxed mt-2">{post.content}</p>}
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <p className="text-xs font-semibold text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" /> Published {post.date}
                      </p>
                      <a href={post.url.replace(/\/embed\/?$/, "/")} target="_blank" rel="noreferrer" className="text-sm font-bold text-pink-600 hover:underline">
                        View on Instagram
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {writtenPosts.map(post => (
          <div
            key={post.id}
            className={`bg-white border rounded-2xl p-6 shadow-sm relative overflow-hidden transition-all duration-300 ${
              post.type === 'verse'
                ? 'border-amber-200 bg-gradient-to-br from-amber-50/20 via-white to-amber-50/10'
                : 'border-slate-100'
            }`}
          >
            {/* Tag Badge */}
            <span className={`text-[10px] uppercase font-black px-2 py-1 rounded-md tracking-wide mb-3 inline-block ${
              post.type === 'verse' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
              post.type === 'quote' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' :
              'bg-slate-100 text-slate-600'
            }`}>
              {post.type}
            </span>

            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold text-slate-800">{post.title}</h3>
                <p className="text-xs font-semibold text-slate-400 mt-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Published {post.date}
                </p>
              </div>
              <Bookmark className="text-slate-300 w-5 h-5 hover:text-amber-500 cursor-pointer" />
            </div>

            <div className="mt-4">
              {post.type === 'quote' || post.type === 'verse' ? (
                <p className="text-lg text-slate-700 italic font-medium leading-relaxed border-l-4 border-amber-400 pl-4 py-1">
                  "{post.content}"
                </p>
              ) : (
                <p className="text-slate-600 leading-relaxed text-sm whitespace-pre-wrap">{post.content}</p>
              )}

              {post.reference && (
                <p className="mt-3 text-sm font-bold text-amber-800">— {post.reference}</p>
              )}
            </div>

            {post.url && (
              <div className="mt-4 p-3 bg-slate-50 rounded-lg border flex items-center gap-2 text-sm text-indigo-600 font-semibold underline">
                <FileText className="w-4 h-4" />
                <a href={post.url} target="_blank" rel="noreferrer">Open Resource Links</a>
              </div>
            )}
          </div>
        ))}

        {pastorPosts.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            <Award className="w-12 h-12 text-slate-200 mx-auto mb-2" />
            No special messages written yet. Subscribe for regular updates.
          </div>
        )}
      </div>
    </div>
  );
};
export default PastorFeed;
