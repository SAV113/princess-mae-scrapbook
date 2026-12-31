import { useState } from 'react';
import { Download, Heart, Menu, X } from 'lucide-react';

interface NavbarProps {
  saveStatus: 'saved' | 'saving' | 'error';
  onOpenBackup: () => void;
}

const NAV_ITEMS = [
  { href: '#home', label: 'Home' },
  { href: '#counter', label: 'Our Time' },
  { href: '#memories', label: 'Memories' },
  { href: '#timeline', label: 'Timeline' },
  { href: '#letter', label: 'Letter' },
  { href: '#reasons', label: 'Reasons' },
  { href: '#surprise', label: 'Surprise' },
  { href: '#future', label: 'Our Future' },
];

export function Navbar({ saveStatus, onOpenBackup }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const statusText =
    saveStatus === 'saving'
      ? 'Saving...'
      : saveStatus === 'error'
        ? 'Save issue'
        : 'Saved';

  return (
    <header className="site-nav-wrap">
      <div className="container">
        <nav className="site-nav" aria-label="Primary navigation">
          <a href="#home" className="nav-brand">
            <Heart size={16} fill="#c86d80" color="#c86d80" />
            <span className="nav-monogram">B &amp; P</span>
            <span className="nav-save-pill" title="Your changes are automatically saved">
              {statusText}
            </span>
          </a>

          <div className="nav-links">
            {NAV_ITEMS.map((item) => (
              <a key={item.href} href={item.href} className="nav-link">
                {item.label}
              </a>
            ))}
          </div>

          <div className="nav-tools">
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={onOpenBackup}
              title="Export or restore your keepsake backup"
            >
              <Download size={14} />
              <span className="nav-backup-label">Backup</span>
            </button>

            <button
              type="button"
              className="icon-btn nav-mobile-toggle"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>

        {mobileOpen && (
          <div className="nav-mobile-drawer">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="nav-link"
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </a>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
