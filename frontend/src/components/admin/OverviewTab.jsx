import { ExternalLink, Calendar, Images, Palette, Music, Mail, Sparkles } from 'lucide-react';
import { formatBirthdayDateDisplay } from '../../lib/timezoneCountdown';

export function OverviewTab({ settings, onSelectTab }) {
  const visibleCount = Object.values(settings?.theme?.visibleSections || {}).filter(Boolean).length;
  const totalSections = Object.keys(settings?.theme?.visibleSections || {}).length || 8;

  const cards = [
    {
      label: 'Celebrating',
      value: settings.personName,
      sub: `From ${settings.senderName}`,
      icon: Sparkles,
      tab: 'details',
    },
    {
      label: 'Birthday Date',
      value: formatBirthdayDateDisplay(settings.birthdayDate),
      sub: settings.timezone,
      icon: Calendar,
      tab: 'details',
    },
    {
      label: 'Memory Photos',
      value: `${settings.photos?.length || 0} Photos`,
      sub: 'Ordered gallery',
      icon: Images,
      tab: 'gallery',
    },
    {
      label: 'Theme & Sections',
      value: settings.theme?.celebrationTheme || 'pastel-rose',
      sub: `${visibleCount}/${totalSections} sections visible`,
      icon: Palette,
      tab: 'theme',
    },
    {
      label: 'Background Music',
      value: settings.music?.enabled ? 'Enabled' : 'Off',
      sub: settings.music?.audioUrl ? settings.music.title : 'No audio uploaded',
      icon: Music,
      tab: 'music',
    },
    {
      label: 'Games & Wishes',
      value: `${settings.quizQuestions?.length || 0} Quiz / ${settings.wishes?.length || 0} Wishes`,
      sub: 'Mini-games, scratch card & wall',
      icon: Sparkles,
      tab: 'games',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#edd7d9] bg-white p-6 shadow-xs">
        <div>
          <h2 className="font-display text-2xl font-semibold">Celebration Overview</h2>
          <p className="mt-1 text-sm text-[#6c5a5f]">
            Everything saved here immediately updates the public birthday page and API.
          </p>
        </div>
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-[#e06d78] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:opacity-95"
        >
          <ExternalLink className="h-4 w-4" />
          Open Public Website
        </a>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onSelectTab(card.tab)}
              className="flex cursor-pointer flex-col items-start rounded-3xl border border-[#edd7d9] bg-white p-5 text-left shadow-xs transition hover:border-[#e06d78]/60 hover:shadow-md"
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#fae9eb] text-[#e06d78]">
                <Icon className="h-5 w-5" />
              </div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#6c5a5f]">
                {card.label}
              </span>
              <span className="mt-1 font-display text-xl font-semibold text-[#2b2124]">
                {card.value}
              </span>
              <span className="mt-1 text-xs text-[#6c5a5f]">{card.sub}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
