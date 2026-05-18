import React, { useState, useEffect } from 'react';
import { BookOpen, Search, Book, RefreshCw } from 'lucide-react';

interface Verse {
  chapter: number;
  verse: number;
  text: string;
}

const BIBLE_BOOKS = [
  "Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy", "Joshua", "Judges", "Ruth",
  "1 Samuel", "2 Samuel", "1 Kings", "2 Kings", "1 Chronicles", "2 Chronicles", "Ezra", "Nehemiah",
  "Esther", "Job", "Psalms", "Proverbs", "Ecclesiastes", "Song of Solomon", "Isaiah", "Jeremiah",
  "Lamentations", "Ezekiel", "Daniel", "Hosea", "Joel", "Amos", "Obadiah", "Jonah", "Micah",
  "Nahum", "Habakkuk", "Zephaniah", "Haggai", "Zechariah", "Malachi",
  "Matthew", "Mark", "Luke", "John", "Acts", "Romans", "1 Corinthians", "2 Corinthians", "Galatians",
  "Ephesians", "Philippians", "Colossians", "1 Thessalonians", "2 Thessalonians", "1 Timothy",
  "2 Timothy", "Titus", "Philemon", "Hebrews", "James", "1 Peter", "2 Peter", "1 John", "2 John",
  "3 John", "Jude", "Revelation"
];

const VERSIONS = [
  { id: 'kjv', name: 'King James Version (KJV)' },
  { id: 'web', name: 'World English Bible (WEB)' },
  { id: 'bbe', name: 'Bible in Basic English (BBE)' },
  { id: 'asv', name: 'American Standard Version (ASV)' }
];

export const BibleViewer: React.FC = () => {
  const [selectedBook, setSelectedBook] = useState('John');
  const [selectedChapter, setSelectedChapter] = useState(1);
  const [selectedVersion, setSelectedVersion] = useState('kjv');
  const [verses, setVerses] = useState<Verse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'read' | 'search'>('read');

  const fetchChapter = async (book: string, chapter: number, version: string) => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`https://bible-api.com/${encodeURIComponent(book)}+${chapter}?translation=${version}`);
      if (!response.ok) throw new Error('Failed to fetch scriptures');
      const data = await response.ok ? await response.json() : null;
      if (data && data.verses) {
        setVerses(data.verses);
      } else {
        throw new Error('Scripture not found');
      }
    } catch (err) {
      // Fallback dummy verses
      setError('Could not connect to the online Bible server. Displaying offline highlights.');
      setVerses([
        { chapter: 1, verse: 1, text: "In the beginning was the Word, and the Word was with God, and the Word was God." },
        { chapter: 1, verse: 2, text: "The same was in the beginning with God." },
        { chapter: 1, verse: 3, text: "All things were made by him; and without him was not any thing made that was made." },
        { chapter: 1, verse: 4, text: "In him was life; and the life was the light of men." }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'read') {
      fetchChapter(selectedBook, selectedChapter, selectedVersion);
    }
  }, [selectedBook, selectedChapter, selectedVersion, activeTab]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`https://bible-api.com/${encodeURIComponent(searchQuery)}?translation=${selectedVersion}`);
      if (!response.ok) throw new Error('Search failed or reference not found');
      const data = await response.json();
      if (data && data.verses) {
        setSearchResult(data.verses);
      } else {
        setSearchResult([]);
      }
    } catch (err) {
      setError('Search lookup failed. Try using exact references (e.g. "Romans 12:1").');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 bg-white shadow-sm border border-slate-100 rounded-2xl my-6">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b pb-4 mb-6">
        <div className="flex items-center gap-3">
          <BookOpen className="w-8 h-8 text-amber-600" />
          <div>
            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Digital Bible</h2>
            <p className="text-sm text-slate-500 font-medium">Read and study the Holy Scriptures</p>
          </div>
        </div>

        <div className="flex items-center bg-slate-100 rounded-xl p-1 w-full md:w-auto">
          <button
            onClick={() => setActiveTab('read')}
            className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${activeTab === 'read' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
          >
            <Book className="w-4 h-4" /> Read
          </button>
          <button
            onClick={() => setActiveTab('search')}
            className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${activeTab === 'search' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
          >
            <Search className="w-4 h-4" /> Search
          </button>
        </div>
      </div>

      {activeTab === 'read' ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="md:col-span-1 space-y-4">
            {/* Version Select */}
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 tracking-wide mb-1">Version</label>
              <select
                value={selectedVersion}
                onChange={(e) => setSelectedVersion(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl bg-slate-50 border-slate-200 text-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                {VERSIONS.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
              </select>
            </div>

            {/* Book Select */}
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 tracking-wide mb-1">Book</label>
              <div className="max-h-60 overflow-y-auto border border-slate-200 rounded-xl bg-slate-50 text-sm">
                {BIBLE_BOOKS.map(book => (
                  <button
                    key={book}
                    onClick={() => { setSelectedBook(book); setSelectedChapter(1); }}
                    className={`w-full text-left px-3 py-2 border-b last:border-b-0 hover:bg-amber-50 transition-colors ${selectedBook === book ? 'bg-amber-100 font-bold text-amber-900' : 'text-slate-700'}`}
                  >
                    {book}
                  </button>
                ))}
              </div>
            </div>

            {/* Chapter Select */}
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 tracking-wide mb-1">Chapter</label>
              <div className="grid grid-cols-5 gap-1 max-h-40 overflow-y-auto p-1 border rounded-xl bg-slate-50 border-slate-200">
                {Array.from({ length: 50 }, (_, i) => i + 1).map(chap => (
                  <button
                    key={chap}
                    onClick={() => setSelectedChapter(chap)}
                    className={`h-8 w-8 text-xs font-semibold rounded flex items-center justify-center transition-all ${selectedChapter === chap ? 'bg-amber-600 text-white font-bold' : 'text-slate-700 hover:bg-slate-200'}`}
                  >
                    {chap}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="md:col-span-3 border border-slate-100 rounded-xl bg-slate-50/50 p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-slate-800">
                {selectedBook} {selectedChapter} <span className="text-xs uppercase px-2 py-1 bg-amber-100 text-amber-800 rounded ml-2">{selectedVersion}</span>
              </h3>
              {loading && <RefreshCw className="animate-spin text-amber-600 w-5 h-5" />}
            </div>

            {error && <p className="text-amber-700 bg-amber-50 p-3 rounded-lg text-sm mb-4">{error}</p>}

            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
              {verses.map(v => (
                <p key={`${v.chapter}-${v.verse}`} className="text-slate-800 leading-relaxed text-lg">
                  <sup className="text-amber-600 font-bold text-xs mr-2">{v.verse}</sup>
                  {v.text}
                </p>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Search Tab */
        <div className="space-y-6">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search Bible or specific reference (e.g. John 3:16, Romans 8:28)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-slate-800"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="bg-amber-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-amber-700 disabled:opacity-50 transition-all flex items-center justify-center"
            >
              Search
            </button>
          </form>

          {loading && <div className="flex justify-center p-8"><RefreshCw className="animate-spin text-amber-600 w-8 h-8" /></div>}

          {error && <p className="text-red-700 bg-red-50 p-3 rounded-lg text-sm">{error}</p>}

          <div className="space-y-4">
            {searchResult.length > 0 ? (
              <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 max-h-[500px] overflow-y-auto space-y-4">
                <h3 className="font-bold text-slate-700">Results for "{searchQuery}":</h3>
                {searchResult.map((v: any, index: number) => (
                  <div key={index} className="pb-4 border-b last:border-b-0 border-slate-200">
                    <span className="font-bold text-amber-700 text-sm">{v.book_name || selectedBook} {v.chapter}:{v.verse}</span>
                    <p className="text-slate-800 text-base mt-1">{v.text}</p>
                  </div>
                ))}
              </div>
            ) : (
              !loading && <div className="text-center text-slate-400 p-8">No specific lookup loaded. Try typing something like 'Jeremiah 29:11'.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
export default BibleViewer;
