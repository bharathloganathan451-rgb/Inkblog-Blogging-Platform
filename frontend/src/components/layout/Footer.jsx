import { Link } from 'react-router-dom';
import { Feather, Github, Globe, Mail, Twitter } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-stone-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white">
                <Feather className="h-4 w-4" />
              </span>
              <span className="font-serif text-xl font-bold tracking-tight text-slate-900">
                INKBLOG
              </span>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-600">
              Share Ideas. Tell Stories. Inspire Minds. INKBLOG is a modern editorial publishing
              platform built for thoughtful writers, engineers, designers, and curious readers.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                aria-label="INKBLOG GitHub"
                className="rounded-lg border border-stone-200 p-2 text-slate-500 transition hover:border-slate-300 hover:text-slate-900"
              >
                <Github className="h-4 w-4" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                aria-label="INKBLOG Twitter"
                className="rounded-lg border border-stone-200 p-2 text-slate-500 transition hover:border-slate-300 hover:text-slate-900"
              >
                <Twitter className="h-4 w-4" />
              </a>
              <a
                href="mailto:editorial@inkblog.dev"
                aria-label="Email INKBLOG"
                className="rounded-lg border border-stone-200 p-2 text-slate-500 transition hover:border-slate-300 hover:text-slate-900"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to="/" className="hover:text-indigo-700">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/explore" className="hover:text-indigo-700">
                  Explore Articles
                </Link>
              </li>
              <li>
                <Link to="/categories" className="hover:text-indigo-700">
                  Categories
                </Link>
              </li>
              <li>
                <Link to="/write" className="hover:text-indigo-700">
                  Write a Story
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-indigo-700">
                  About INKBLOG
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Contact & Studio
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-slate-400" />
                <span>editorial@inkblog.dev</span>
              </li>
              <li className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-slate-400" />
                <span>Bengaluru, India</span>
              </li>
              <li className="pt-2 text-xs text-slate-500">
                Built as a Full Stack Development Internship project at THIRANEX.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-stone-200 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} INKBLOG Publishing Platform. All rights reserved.</p>
          <p>Crafted with React, Express, Prisma & PostgreSQL.</p>
        </div>
      </div>
    </footer>
  );
}
