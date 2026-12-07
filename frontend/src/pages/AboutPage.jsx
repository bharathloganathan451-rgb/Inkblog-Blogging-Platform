import { Link } from 'react-router-dom';
import { BookOpenCheck, MessageSquareHeart, ShieldCheck, Sparkles } from 'lucide-react';

export default function AboutPage() {
  const pillars = [
    {
      icon: BookOpenCheck,
      title: 'Distraction-Free Editorial Craft',
      description:
        'Designed around generous whitespace, crisp serif headings, and comfortable reading widths so every long-form story feels like a modern digital journal.',
    },
    {
      icon: MessageSquareHeart,
      title: 'Constructive Community Discussions',
      description:
        'Every published article includes chronological discussions, nested replies, comment likes, and ownership controls for respectful dialogue.',
    },
    {
      icon: ShieldCheck,
      title: 'Security & Content Ownership',
      description:
        'Built with JWT authentication, bcrypt password hashing, server-side Zod validation, HTML sanitization, and strict role-based authorization.',
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-stone-200 bg-white p-8 sm:p-12">
        <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700">
          <Sparkles className="h-3.5 w-3.5" />
          About INKBLOG
        </div>
        <h1 className="mt-5 font-serif text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Share Ideas. Tell Stories. Inspire Minds.
        </h1>
        <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
          INKBLOG is a full-stack editorial publishing platform where writers, engineers, designers,
          and learners publish long-form essays, manage drafts, and engage with readers through
          meaningful comments.
        </p>
        <p className="mt-4 text-sm leading-relaxed text-slate-500">
          Developed as a comprehensive Full Stack Development Internship project at{' '}
          <strong className="text-slate-800">THIRANEX</strong>, engineered with React, Redux
          Toolkit, Tailwind CSS, Express.js, Prisma ORM, and PostgreSQL.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {pillars.map((item) => (
            <div key={item.title} className="rounded-2xl border border-stone-200 bg-[#FAFAF9] p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                <item.icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-serif text-xl font-bold text-slate-900">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-4 border-t border-stone-200 pt-8">
          <Link
            to="/explore"
            className="rounded-full bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Explore Published Articles
          </Link>
          <Link
            to="/write"
            className="rounded-full border border-stone-300 bg-white px-6 py-2.5 text-sm font-semibold text-slate-800 hover:bg-stone-50"
          >
            Start Writing
          </Link>
        </div>
      </div>
    </div>
  );
}
