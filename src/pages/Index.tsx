import React, { useState } from 'react';
import { Home, MessageCircle, Users, Megaphone, MoreHorizontal, Search, Bell, Send, Mic, Paperclip, BookOpen, Image as ImageIcon, ArrowLeft, X } from 'lucide-react';

// Brand palette (JUFRA Manyama identity)
const C = {
  forest: '#1F4D35',
  charcoal: '#1C1F1D',
  gold: '#C9A227',
  brown: '#3B2A1E',
  cream: '#F4EEDF',
  white: '#FFFFFF',
};

const NAV = [
  { label: 'Home', icon: Home },
  { label: 'Chats', icon: MessageCircle, badge: 3 },
  { label: 'Community', icon: Users },
  { label: 'Updates', icon: Megaphone, badge: 2 },
  { label: 'More', icon: MoreHorizontal },
];

// Sample preview data (hardcoded for the first version only)
const ANNOUNCEMENTS = [
  { id: 1, title: 'Monthly formation meeting', body: 'All Novices and Postulants are invited to the monthly formation meeting after Sunday Mass.', important: true, date: '18 Dec 2026', author: 'Teacher/Formator' },
  { id: 2, title: 'Christmas service preparations', body: 'Members are asked to report to the parish hall for rehearsals this week.', important: false, date: '16 Dec 2026', author: 'Secretary' },
];

const CHATS = [
  { id: 1, name: 'JUFRA General Chat', last: 'See you all at practice!', time: '09:12', unread: 3, online: true },
  { id: 2, name: 'Leaders Room', last: 'Minutes have been shared.', time: 'Yesterday', unread: 0, online: false },
  { id: 3, name: 'Sample Member', last: 'Thank you, Brother.', time: 'Mon', unread: 0, online: true },
];

const MESSAGES = [
  { id: 1, mine: false, text: 'Peace and good morning! Are we still meeting on Saturday?', time: '08:50' },
  { id: 2, mine: true, text: 'Yes, at 14:00 at the parish hall. Bring your formation booklet.', time: '08:54', read: true },
  { id: 3, mine: false, text: 'Thank you, Brother. I will be there.', time: '08:56' },
];

const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`rounded-2xl p-5 ${className}`} style={{ background: C.brown }}>{children}</div>
);

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <h2 className="text-lg sm:text-xl font-semibold mb-3" style={{ fontFamily: '"Playfair Display", serif', color: C.cream }}>{children}</h2>
);

const Index = () => {
  const [active, setActive] = useState('Home');
  const [drawer, setDrawer] = useState(false);
  const [view, setView] = useState<'list' | 'chat'>('list');
  const [draft, setDraft] = useState('');

  const go = (label: string) => {
    setActive(label);
    setDrawer(false);
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden" style={{ background: C.charcoal, color: C.cream, fontFamily: '"DM Sans", system-ui, sans-serif' }}>
      {/* Header */}
      <header className="sticky top-0 z-30 border-b" style={{ background: C.forest, borderColor: C.brown }}>
        <div className="mx-auto flex items-center justify-between gap-3 px-4 py-3 max-w-6xl">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-bold" style={{ background: C.gold, color: C.forest }}>τ</div>
            <div className="min-w-0">
              <p className="font-semibold leading-tight truncate" style={{ fontFamily: '"Playfair Display", serif' }}>JUFRA Manyama</p>
              <p className="text-[11px] leading-tight truncate opacity-80">FAITH · FRATERNITY · SERVICE</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button aria-label="Search" className="hidden sm:flex h-10 items-center gap-2 rounded-full px-3 text-sm" style={{ background: C.charcoal }}>
              <Search className="h-4 w-4" /> <span className="opacity-70">Search members, chats…</span>
            </button>
            <button aria-label="Search" className="sm:hidden flex h-11 w-11 items-center justify-center rounded-full" style={{ background: C.charcoal }}>
              <Search className="h-5 w-5" />
            </button>
            <button aria-label="Notifications" className="relative flex h-11 w-11 items-center justify-center rounded-full" style={{ background: C.charcoal }}>
              <Bell className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 rounded-full px-1.5 text-[10px] font-bold" style={{ background: C.gold, color: C.charcoal }}>5</span>
            </button>
            <button aria-label="Profile" className="flex h-11 w-11 items-center justify-center rounded-full font-semibold" style={{ background: C.gold, color: C.charcoal }}>S</button>
          </div>
        </div>

        {/* Top navigation */}
        <nav className="border-t" style={{ borderColor: C.brown }}>
          <ul className="mx-auto flex max-w-6xl items-center justify-between gap-1 px-2 py-2 overflow-x-auto">
            {NAV.map(({ label, icon: Icon, badge }) => {
              const isActive = active === label;
              return (
                <li key={label} className="flex-1 min-w-[56px]">
                  <button
                    onClick={() => (label === 'More' ? setDrawer((d) => !d) : go(label))}
                    aria-current={isActive ? 'page' : undefined}
                    className="relative mx-auto flex w-full min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-full px-2 py-1.5 text-xs font-medium transition-colors"
                    style={isActive ? { background: C.gold, color: C.charcoal } : { color: C.cream }}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{label}</span>
                    {badge && (
                      <span className="absolute top-0.5 right-2 rounded-full px-1.5 text-[10px] font-bold" style={{ background: C.cream, color: C.forest }}>{badge}</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* More drawer */}
        {drawer && (
          <div className="border-t px-4 py-3" style={{ background: C.brown, borderColor: C.forest }}>
            <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2">
              {['My Profile', 'Gallery', 'Attendance', 'Learning', 'Account & Security', 'Sign Out'].map((item) => (
                <button key={item} onClick={() => go('More')} className="min-h-[44px] rounded-full border px-4 text-sm" style={{ borderColor: C.gold, color: C.cream }}>
                  {item}
                </button>
              ))}
              <button aria-label="Close menu" onClick={() => setDrawer(false)} className="ml-auto flex h-11 w-11 items-center justify-center">
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 space-y-6">
        {/* Hero */}
        <section className="rounded-2xl p-6 sm:p-8" style={{ background: `linear-gradient(135deg, ${C.forest}, ${C.brown})` }}>
          <p className="text-xs uppercase tracking-widest" style={{ color: C.gold }}>St. Mark Parish · Manyama</p>
          <h1 className="mt-2 text-2xl sm:text-4xl font-bold" style={{ fontFamily: '"Playfair Display", serif' }}>Peace and good to you, Junior Franciscan</h1>
          <p className="mt-2 text-sm opacity-85 max-w-2xl">PEACE · PAX · ICHIBOTEMUTENDERE · FRANCISCO SHIFWE UTULOMBELEKO</p>
        </section>

        {/* Responsive grid: announcements + chat */}
        <div className="grid gap-6 lg:grid-cols-5">
          {/* Announcements */}
          <section className="lg:col-span-2">
            <SectionTitle>Announcements</SectionTitle>
            <div className="space-y-3">
              {ANNOUNCEMENTS.map((a) => (
                <Card key={a.id}>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold">{a.title}</h3>
                    {a.important && <span className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase" style={{ background: C.gold, color: C.charcoal }}>Important</span>}
                  </div>
                  <p className="mt-2 text-sm opacity-85">{a.body}</p>
                  <p className="mt-3 text-xs opacity-60">{a.author} · {a.date}</p>
                </Card>
              ))}
            </div>
          </section>

          {/* Private chat */}
          <section className="lg:col-span-3">
            <SectionTitle>Private Chat</SectionTitle>
            <Card className="p-0 overflow-hidden">
              {view === 'list' ? (
                <ul>
                  {CHATS.map((c) => (
                    <li key={c.id}>
                      <button
                        onClick={() => setView('chat')}
                        className="flex w-full min-h-[64px] items-center gap-3 px-4 py-3 text-left transition-colors hover:brightness-110"
                      >
                        <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-semibold" style={{ background: C.forest }}>
                          {c.name[0]}
                          {c.online && <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2" style={{ background: '#4ADE80', borderColor: C.brown }} />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-medium truncate">{c.name}</p>
                            <span className="text-xs opacity-60 shrink-0">{c.time}</span>
                          </div>
                          <p className="text-sm opacity-70 truncate">{c.last}</p>
                        </div>
                        {c.unread > 0 && <span className="shrink-0 rounded-full px-2 py-0.5 text-xs font-bold" style={{ background: C.gold, color: C.charcoal }}>{c.unread}</span>}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex flex-col h-[460px]">
                  <div className="flex items-center gap-3 border-b px-3 py-3" style={{ borderColor: C.forest }}>
                    <button aria-label="Back to chats" onClick={() => setView('list')} className="flex h-11 w-11 items-center justify-center rounded-full" style={{ background: C.charcoal }}>
                      <ArrowLeft className="h-5 w-5" />
                    </button>
                    <div className="min-w-0">
                      <p className="font-semibold truncate">Sample Member</p>
                      <p className="text-xs opacity-70">Online</p>
                    </div>
                  </div>
                  <div className="flex-1 space-y-3 overflow-y-auto p-4">
                    {MESSAGES.map((m) => (
                      <div key={m.id} className={`flex ${m.mine ? 'justify-end' : 'justify-start'}`}>
                        <div className="max-w-[80%] rounded-2xl px-4 py-2 text-sm" style={{ background: m.mine ? C.gold : C.charcoal, color: m.mine ? C.charcoal : C.cream }}>
                          <p>{m.text}</p>
                          <p className="mt-1 text-[10px] opacity-70 text-right">
                            {m.time}{m.mine && m.read ? ' · Read' : ''}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={(e) => { e.preventDefault(); setDraft(''); }} className="flex items-center gap-2 border-t p-3" style={{ borderColor: C.forest }}>
                    <button type="button" aria-label="Attach file" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full" style={{ background: C.charcoal }}><Paperclip className="h-5 w-5" /></button>
                    <input
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      placeholder="Write a message…"
                      className="min-h-[44px] min-w-0 flex-1 rounded-full px-4 text-sm outline-none"
                      style={{ background: C.charcoal, color: C.cream }}
                    />
                    <button type="button" aria-label="Record voice note" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full" style={{ background: C.charcoal }}><Mic className="h-5 w-5" /></button>
                    <button type="submit" aria-label="Send" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full" style={{ background: C.gold, color: C.charcoal }}><Send className="h-5 w-5" /></button>
                  </form>
                </div>
              )}
            </Card>
          </section>
        </div>

        {/* Placeholder sections */}
        <div className="grid gap-6 sm:grid-cols-3">
          <section>
            <SectionTitle>Community</SectionTitle>
            <Card>
              <Users className="h-6 w-6 mb-2" style={{ color: C.gold }} />
              <p className="text-sm opacity-85">Member status posts and gallery highlights will appear here.</p>
            </Card>
          </section>
          <section>
            <SectionTitle>Formation</SectionTitle>
            <Card>
              <BookOpen className="h-6 w-6 mb-2" style={{ color: C.gold }} />
              <p className="text-sm opacity-85">Learning documents, audio lessons and quizzes will appear here.</p>
            </Card>
          </section>
          <section>
            <SectionTitle>Gallery</SectionTitle>
            <Card>
              <ImageIcon className="h-6 w-6 mb-2" style={{ color: C.gold }} />
              <p className="text-sm opacity-85">Parish and JUFRA photographs will appear here.</p>
            </Card>
          </section>
        </div>
      </main>

      <footer className="px-4 py-6 text-center text-xs opacity-60" style={{ color: C.cream }}>
        St. Mark Parish · JUFRA Manyama · Preview with sample content
      </footer>

    </div>
  );
};

export default Index;
