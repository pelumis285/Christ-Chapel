import React, { useState } from 'react';
import { useChurch } from '../../context/ChurchContext';
import { Image, Folder, Calendar, Download, Eye, X } from 'lucide-react';

export const GalleryViewer: React.FC = () => {
  const { albums } = useChurch();
  const [selectedAlbum, setSelectedAlbum] = useState<string | null>(null);
  const [viewerPhoto, setViewerPhoto] = useState<string | null>(null);

  const currentAlbum = albums.find(a => a.id === selectedAlbum);

  const handleDownload = (photoUrl: string) => {
    // Standard simulation of triggering a download
    const link = document.createElement('a');
    link.href = photoUrl;
    link.download = 'ChristChapel_Gallery.jpg';
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="flex items-center gap-3 mb-8 border-b pb-4">
        <Image className="w-8 h-8 text-indigo-600" />
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Photo Gallery</h2>
          <p className="text-sm text-slate-500 font-medium">Relive our glorious moments together</p>
        </div>
      </div>

      {/* Back button if an album is opened */}
      {selectedAlbum && (
        <button
          onClick={() => setSelectedAlbum(null)}
          className="mb-6 flex items-center gap-2 text-slate-600 hover:text-slate-900 font-semibold text-sm bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm transition-all"
        >
          <Folder className="w-4 h-4" /> View All Albums
        </button>
      )}

      {/* Album List */}
      {!selectedAlbum ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {albums.map(album => (
            <div
              key={album.id}
              onClick={() => setSelectedAlbum(album.id)}
              className="group cursor-pointer bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="h-48 relative overflow-hidden bg-slate-200">
                {album.photos.length > 0 ? (
                  <img
                    src={album.photos[0]}
                    alt={album.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-slate-400">
                    <Image className="w-12 h-12" />
                  </div>
                )}
                <div className="absolute bottom-2 right-2 bg-slate-900/70 backdrop-blur-sm text-white font-semibold text-xs px-2 py-1 rounded">
                  {album.photos.length} Photos
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold mb-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {album.date}
                </div>
                <h4 className="font-bold text-slate-800 line-clamp-1 group-hover:text-indigo-600 transition-colors">{album.title}</h4>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{album.description}</p>
              </div>
            </div>
          ))}

          {albums.length === 0 && (
            <div className="col-span-full text-center py-12 text-slate-400">
              No photo albums created yet. Media admins update this regularly!
            </div>
          )}
        </div>
      ) : (
        /* Inside Album Photos */
        <div>
          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-slate-800">{currentAlbum?.title}</h3>
              <p className="text-sm text-slate-500 mt-1">{currentAlbum?.description}</p>
            </div>
            <div className="text-xs font-semibold text-slate-400 bg-white px-3 py-1 border rounded-lg h-fit border-slate-200">
              {currentAlbum?.date}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {currentAlbum?.photos.map((photo, index) => (
              <div key={index} className="relative group rounded-xl overflow-hidden shadow-sm bg-slate-100 h-52 border border-slate-200/50">
                <img
                  src={photo}
                  alt={`Sermon image ${index}`}
                  className="w-full h-full object-cover transition-all group-hover:scale-105 duration-300 cursor-pointer"
                  onClick={() => setViewerPhoto(photo)}
                />
                {/* Actions overlay */}
                <div className="absolute inset-0 bg-slate-900/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all gap-4">
                  <button
                    onClick={() => setViewerPhoto(photo)}
                    className="p-2 bg-white/90 rounded-full text-slate-800 hover:bg-white transition-all shadow"
                    title="View Image"
                  >
                    <Eye className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleDownload(photo)}
                    className="p-2 bg-indigo-600 rounded-full text-white hover:bg-indigo-700 transition-all shadow"
                    title="Download Image"
                  >
                    <Download className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Full Screen Viewer Modal */}
      {viewerPhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/90 p-4">
          <button
            onClick={() => setViewerPhoto(null)}
            className="absolute top-4 right-4 text-white hover:text-slate-300 p-2 rounded-full bg-slate-800/50 hover:bg-slate-800 transition-all"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={viewerPhoto}
            alt="Expanded view"
            className="max-h-[85vh] max-w-full rounded-lg shadow-2xl object-contain"
          />
          <button
            onClick={() => handleDownload(viewerPhoto)}
            className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-xl shadow-xl transition-all hover:scale-105"
          >
            <Download className="w-5 h-5" /> Download Full Image
          </button>
        </div>
      )}
    </div>
  );
};
export default GalleryViewer;
