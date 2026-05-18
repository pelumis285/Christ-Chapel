import { useEffect, useState } from 'react';
import { ChurchProvider, useChurch } from './context/ChurchContext';
import { Navigation } from './components/Navigation';
import { Homepage } from './components/Home/Homepage';
import { BibleViewer } from './components/Bible/BibleViewer';
import { LivestreamViewer } from './components/Livestream/LivestreamViewer';
import { GalleryViewer } from './components/Gallery/GalleryViewer';
import { PastorFeed } from './components/PastorContent/PastorFeed';
import { Contact } from './components/About/Contact';
import { Giving } from './components/About/Giving';
import { AdminDashboard } from './components/Admin/AdminDashboard';

const createFallbackFavicon = (label: string) => {
  const safeLabel = (label || 'CC').slice(0, 3).toUpperCase();
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
      <rect width="64" height="64" rx="14" fill="#4f46e5" />
      <text x="32" y="39" font-size="24" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-weight="700">${safeLabel}</text>
    </svg>
  `;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const AppShell = () => {
  const [currentPage, setCurrentPage] = useState('home');
  const { branding, theme } = useChurch();
  const socialLinks = [
    { label: 'Instagram', url: branding.instagramUrl },
    { label: 'Facebook', url: branding.facebookUrl },
    { label: 'YouTube', url: branding.youtubeUrl },
  ].filter((link) => Boolean(link.url?.trim()));

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <Homepage onNavigate={setCurrentPage} />;
      case 'bible':
        return <BibleViewer />;
      case 'live':
        return <LivestreamViewer />;
      case 'gallery':
        return <GalleryViewer />;
      case 'pastor':
        return <PastorFeed />;
      case 'contact':
        return <Contact />;
      case 'giving':
        return <Giving />;
      case 'admin':
        return <AdminDashboard />;
      default:
        return <Homepage onNavigate={setCurrentPage} />;
    }
  };

  useEffect(() => {
    const titleSuffix = branding.browserTitleSuffix?.trim();
    document.title = titleSuffix ? `${branding.siteName} - ${titleSuffix}` : branding.siteName;

    let favicon = document.querySelector<HTMLLinkElement>("link[rel='icon']");
    if (!favicon) {
      favicon = document.createElement('link');
      favicon.rel = 'icon';
      document.head.appendChild(favicon);
    }

    favicon.href = branding.faviconUrl?.trim() || createFallbackFavicon(branding.shortName);
  }, [branding]);

  return (
    <div className="min-h-screen flex flex-col antialiased" style={{ backgroundColor: theme.appBackground }}>
      <Navigation currentPage={currentPage} onNavigate={setCurrentPage} />

      <main className="flex-grow">
        {renderPage()}
      </main>

      <footer
        className="text-center py-8 border-t text-xs"
        style={{
          backgroundColor: theme.footerBackground,
          color: theme.footerText,
          borderColor: theme.footerMutedText,
        }}
      >
        {socialLinks.length > 0 && (
          <div className="mb-5 flex flex-wrap items-center justify-center gap-3 px-4">
            {socialLinks.map((link) => (
              <a
                key={link.label}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border px-4 py-2 text-xs font-bold transition-colors"
                style={{
                  borderColor: theme.footerMutedText,
                  color: theme.footerText,
                  backgroundColor: `${theme.footerMutedText}22`,
                }}
              >
                {link.label}
              </a>
            ))}
          </div>
        )}
        <p>{branding.footerText}</p>
        <p className="mt-1 font-semibold" style={{ color: theme.footerMutedText }}>
          {branding.footerSubtext}
        </p>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <ChurchProvider>
      <AppShell />
    </ChurchProvider>
  );
}
