'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme-toggle';
import { AnimatedButton } from '@/components/animated-button';
import { Brain, Menu, X } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';

function MoreMenu({ navItems, onSignOut }: { navItems: { href: string; label: string }[]; onSignOut: () => void }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button className="px-2 py-1 bg-neutral-100 dark:bg-neutral-800 rounded" onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="menu">
        More
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded shadow-lg z-50">
          <div className="py-1">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} className="block px-3 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700" onClick={() => setOpen(false)}>
                {item.label}
              </Link>
            ))}
            <button className="w-full text-left px-3 py-2 text-sm text-red-600" onClick={() => { setOpen(false); onSignOut(); }}>
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const firstLinkRef = useRef<HTMLAnchorElement | null>(null);
  const pathname = usePathname();

  const navItems = [
    { href: '/ai-interviews', label: 'AI Mock Interviews' },
    { href: '/resume-builder', label: 'Resume Analyzer' },
    { href: '/analytics', label: 'Career Analytics' },
    { href: '/recruiters', label: 'For Recruiters' },
    { href: '/blog', label: 'Blog' },
    { href: '/faq', label: 'FAQ' },
  ];

  // Hide recruiter-facing nav items for students to avoid confusion
  const filteredNavItems = navItems.filter((it) => {
    if (!isAuthenticated) return true;
    // if the logged-in user is a student, hide 'For Recruiters'
    if (it.href === '/recruiters' && (user as any)?.role === 'student') return false;
    return true;
  });

  const isActive = (href: string) => {
    if (!pathname) return false;
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(href + '/');
  };

  // Close on Escape and manage focus
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setIsMenuOpen(false);
    }
    if (isMenuOpen) {
      document.addEventListener('keydown', onKeyDown);
      // lock scroll
      document.body.classList.add('overflow-hidden');
      // focus first link when menu opens
      setTimeout(() => firstLinkRef.current?.focus(), 0);
    } else {
      document.removeEventListener('keydown', onKeyDown);
      document.body.classList.remove('overflow-hidden');
    }
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.classList.remove('overflow-hidden');
    };
  }, [isMenuOpen]);

  return (
  <nav aria-label="Primary" className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-b border-gray-200 dark:border-gray-800 sticky top-0 z-50 transition-colors duration-200">
    <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8"> {/* slightly reduced left padding to nudge logo left */}
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <Brain className="h-8 w-8 text-blue-600" />
            <span className="text-xl font-bold text-gray-900 dark:text-white">InterviewMate</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            {filteredNavItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm transition-colors duration-200 px-2 py-1 rounded-md whitespace-nowrap ${isActive(item.href) ? 'text-blue-600 dark:text-blue-400 font-semibold bg-blue-50 dark:bg-gray-800' : 'text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400'}`}
                aria-current={isActive(item.href) ? 'page' : undefined}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Desktop Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            <div className="mr-3" /> {/* small spacer so FAQ doesn't butt up to ThemeToggle */}
            <ThemeToggle />
            {isAuthenticated ? (
              <div className="flex items-center space-x-3">
                <AnimatedButton variant="ghost" asChild className="px-2 py-1">
                  <Link href={
                    (user as any)?.role === 'recruiter' ? '/dashboard/recruiter' :
                    (user as any)?.role === 'institution' ? '/dashboard/institution' :
                    '/dashboard/candidate'
                  } className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-neutral-800 text-white flex items-center justify-center text-sm font-medium">{(user?.name || 'U').split(' ').map(s => s[0]).slice(0,2).join('')}</div>
                  </Link>
                </AnimatedButton>
                <AnimatedButton variant="outline" onClick={logout}>Sign Out</AnimatedButton>
              </div>
            ) : (
              <AnimatedButton variant="outline" asChild>
                <Link href="/signin">Sign In</Link>
              </AnimatedButton>
            )}
            <AnimatedButton className="bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700" asChild>
              <Link href="/get-started">Get Started</Link>
            </AnimatedButton>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="sm"
              aria-controls="mobile-menu"
              aria-expanded={isMenuOpen}
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden" role="dialog" aria-modal="true" aria-labelledby="mobile-menu-title">
            {/* Overlay */}
            <div className="fixed inset-0 bg-black/40" onClick={() => setIsMenuOpen(false)} />

            <div ref={menuRef} id="mobile-menu" className="fixed right-0 top-0 h-full w-72 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-800 shadow-xl transform transition-transform duration-200">
              <div className="px-4 pt-6 pb-4 overflow-y-auto h-full">
                <div className="flex items-center justify-between">
                  <Link href="/" className="flex items-center space-x-2" onClick={() => setIsMenuOpen(false)}>
                    <Brain className="h-6 w-6 text-blue-600" />
                    <span className="text-lg font-bold text-gray-900 dark:text-white">InterviewMate</span>
                  </Link>
                  <Button variant="ghost" size="sm" onClick={() => setIsMenuOpen(false)} aria-label="Close menu">
                    <X className="h-5 w-5" />
                  </Button>
                </div>

                <nav className="mt-6 space-y-1" aria-labelledby="mobile-menu-title">
                  <h2 id="mobile-menu-title" className="sr-only">Mobile Navigation</h2>
                  {navItems.map((item, idx) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      ref={idx === 0 ? firstLinkRef : undefined}
                      onClick={() => setIsMenuOpen(false)}
                      className={`block px-3 py-3 rounded-md transition-colors ${isActive(item.href) ? 'bg-blue-50 dark:bg-gray-800 text-blue-600 dark:text-blue-400 font-semibold' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'}`}
                      aria-current={isActive(item.href) ? 'page' : undefined}
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>

                <div className="mt-6 border-t border-gray-100 dark:border-gray-800 pt-4 space-y-3">
                  <div className="flex justify-center">
                    <ThemeToggle />
                  </div>
                  {isAuthenticated ? (
                    <div className="px-3 space-y-2">
                      <AnimatedButton asChild className="w-full">
                        <Link href={
                          (user as any)?.role === 'recruiter' ? '/dashboard/recruiter' :
                          (user as any)?.role === 'institution' ? '/dashboard/institution' :
                          '/dashboard/candidate'
                        }>Your Dashboard</Link>
                      </AnimatedButton>
                      <AnimatedButton variant="outline" className="w-full" onClick={logout}>Sign Out</AnimatedButton>
                    </div>
                  ) : (
                    <div className="px-3">
                      <AnimatedButton variant="outline" asChild className="w-full">
                        <Link href="/signin">Sign In</Link>
                      </AnimatedButton>
                    </div>
                  )}

                  <div className="px-3">
                    <AnimatedButton className="bg-gradient-to-r from-blue-600 to-violet-600 w-full" asChild>
                      <Link href="/get-started">Get Started</Link>
                    </AnimatedButton>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}