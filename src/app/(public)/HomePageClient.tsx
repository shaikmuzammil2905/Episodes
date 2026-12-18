'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import HeroSection from '@/components/HeroSection';
import StoryCard from '@/components/StoryCard';
import { useModal } from '@/context/ModalContext';
import type { Story, Genre } from '@/lib/types';
import {
  isNovel,
  isLongStory,
  isShortStory,
  isFunStory,
  isComedyStory,
  isEnglish,
  isTelugu,
  matchesLanguage,
} from '@/lib/normalization';

interface HomePageClientProps {
  stories: Story[];
  genres: Genre[];
  languageNames: string[];
  categoryNames: string[];
}

export default function HomePageClient({ stories, genres, languageNames, categoryNames }: HomePageClientProps) {
  const { openGenreModal } = useModal();
  const [selectedCategory, setSelectedCategory] = useState<string>(categoryNames[0] || 'Novels');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('All Languages');

  // Simple translations for Telugu and Hindi
  const t = (text: string) => {
    const lang = selectedLanguage.toLowerCase();
    
    if (lang === 'telugu' || lang === 'te') {
      switch (text) {
        case 'Language': return 'భాష';
        case 'Popular Stories': return 'ప్రసిద్ధ కథలు';
        case 'Trending Stories': return 'ట్రెండింగ్ కథలు';
        case 'Latest Stories': return 'తాజా కథలు';
        case 'Long Stories': return 'పెద్ద కథలు';
        case 'Short Stories': return 'చిన్న కథలు';
        case 'Novels': return 'నవలలు';
        case 'Fun Stories': return 'వినోద కథలు';
        case 'Comedy Stories': return 'హాస్య కథలు';
        case 'Discover by Genre': return 'కథా రకాలు';
        case 'No popular stories found for this filter.': return 'ఈ ఫిల్టర్ కోసం ప్రసిద్ధ కథలు కనుగొనబడలేదు.';
        case 'No trending stories found for this filter.': return 'ఈ ఫిల్టర్ కోసం ట్రెండింగ్ కథలు కనుగొనబడలేదు.';
        case 'No latest stories found for this filter.': return 'ఈ ఫిల్టర్ కోసం తాజా కథలు కనుగొనబడలేదు.';
        case 'No long stories found for this filter.': return 'ఈ ఫిల్టర్ కోసం పెద్ద కథలు కనుగొనబడలేదు.';
        case 'No short stories found for this filter.': return 'ఈ ఫిల్టర్ కోసం చిన్న కథలు కనుగొనబడలేదు.';
        case 'No novels found for this filter.': return 'ఈ ఫిల్టర్ కోసం నవలలు కనుగొనబడలేదు.';
        case 'No fun stories found for this filter.': return 'ఈ ఫిల్టర్ కోసం వినోద కథలు కనుగొనబడలేదు.';
        case 'No comedy stories found for this filter.': return 'ఈ ఫిల్టర్ కోసం హాస్య కథలు కనుగొనబడలేదు.';
        default: return text;
      }
    }
    
    if (lang === 'hindi' || lang === 'hi') {
      switch (text) {
        case 'Language': return 'भाषा';
        case 'Popular Stories': return 'लोकप्रिय कहानियाँ';
        case 'Trending Stories': return 'ट्रेंडिंग कहानियाँ';
        case 'Latest Stories': return 'नवीनतम कहानियाँ';
        case 'Long Stories': return 'लंबी कहानियाँ';
        case 'Short Stories': return 'लघु कहानियाँ';
        case 'Novels': return 'उपन्यास';
        case 'Fun Stories': return 'रोचक कहानियाँ';
        case 'Comedy Stories': return 'हास्य कहानियाँ';
        case 'Discover by Genre': return 'शैली के अनुसार खोजें';
        case 'No popular stories found for this filter.': return 'इस फ़िल्टर के लिए कोई लोकप्रिय कहानियाँ नहीं मिलीं।';
        case 'No trending stories found for this filter.': return 'इस फ़िल्टर के लिए कोई ट्रेंडिंग कहानियाँ नहीं मिलीं।';
        case 'No latest stories found for this filter.': return 'इस फ़िल्टर के लिए कोई नवीनतम कहानियाँ नहीं मिलीं।';
        default: return text;
      }
    }
    
    return text;
  };

  // Filter logic
  const filteredStories = useMemo(() => {
    let result = stories;
    if (selectedLanguage && selectedLanguage !== 'All Languages') {
      result = result.filter(
        s =>
          matchesLanguage(s.language, selectedLanguage) ||
          (s.languageCode && matchesLanguage(s.languageCode, selectedLanguage))
      );
    }
    return result;
  }, [selectedLanguage, stories]);

  const popularStories = filteredStories.filter(s => s.featured);
  const trendingStories = filteredStories.filter(s => s.recommended || s.trending);
  const latestStories = [...filteredStories].reverse();

  const longStories = filteredStories.filter(isLongStory);
  const shortStories = filteredStories.filter(isShortStory);
  const novels = filteredStories.filter(isNovel);
  const funStories = filteredStories.filter(isFunStory);
  const comedyStories = filteredStories.filter(isComedyStory);

  const renderCarousel = (list: Story[]) => (
    <div className="carousel-container">
      <div className="stories-carousel">
        {list.map((story) => (
          <div key={story.id} className="carousel-item">
            <StoryCard story={story} />
          </div>
        ))}
      </div>
    </div>
  );

  const renderSection = ({
    title,
    sectionStories,
    emptyMessage,
    viewAllHref,
    maxPerGroup,
    isFirst = false,
  }: {
    title: string;
    sectionStories: Story[];
    emptyMessage: string;
    viewAllHref?: string;
    maxPerGroup?: number;
    isFirst?: boolean;
  }) => {
    const isAllLanguages = !selectedLanguage || selectedLanguage === 'All Languages';
    const limitList = (list: Story[]) => (maxPerGroup ? list.slice(0, maxPerGroup) : list);

    const englishStories = isAllLanguages ? limitList(sectionStories.filter(isEnglish)) : [];
    const teluguStories = isAllLanguages ? limitList(sectionStories.filter(isTelugu)) : [];
    const otherStories = isAllLanguages
      ? limitList(sectionStories.filter((s) => !isEnglish(s) && !isTelugu(s)))
      : [];
    const singleLanguageStories = !isAllLanguages ? limitList(sectionStories) : [];

    const hasContent = isAllLanguages
      ? englishStories.length > 0 || teluguStories.length > 0 || otherStories.length > 0
      : singleLanguageStories.length > 0;

    return (
      <section className={`section bg-main${isFirst ? ' pt-0' : ''}`}>
        <div className="container">
          <div className="section-header-flex">
            <h2 className="section-title">{title}</h2>
            {viewAllHref && (
              <Link href={viewAllHref} className="view-all-link">View All &rarr;</Link>
            )}
          </div>

          {!hasContent ? (
            <div className="empty-state">{emptyMessage}</div>
          ) : isAllLanguages ? (
            <div className="language-groups-stack">
              {englishStories.length > 0 && (
                <div className="language-group">
                  <div className="language-group-header">
                    <span className="language-group-badge english">English Stories</span>
                  </div>
                  {renderCarousel(englishStories)}
                </div>
              )}
              {teluguStories.length > 0 && (
                <div className="language-group">
                  <div className="language-group-header">
                    <span className="language-group-badge telugu">Telugu Stories • తెలుగు కథలు</span>
                  </div>
                  {renderCarousel(teluguStories)}
                </div>
              )}
              {otherStories.length > 0 && (
                <div className="language-group">
                  <div className="language-group-header">
                    <span className="language-group-badge other">Other Languages</span>
                  </div>
                  {renderCarousel(otherStories)}
                </div>
              )}
            </div>
          ) : (
            renderCarousel(singleLanguageStories)
          )}
        </div>
      </section>
    );
  };

  return (
    <>
      {/* ──── HERO & SEARCH ──── */}
      <HeroSection stories={stories} />

      {/* ──── LANGUAGE FILTER ──── */}
      <section className="language-filter-section">
        <div className="container">
          <div className="language-filter-wrapper">
            <label className="language-label" htmlFor="language-select">{t('Language')}</label>
            <div className="select-wrapper">
              <select 
                id="language-select" 
                className="language-select"
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
              >
                {languageNames.map(lang => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* ──── POPULAR STORIES ──── */}
      {renderSection({
        title: t('Popular Stories'),
        sectionStories: popularStories,
        emptyMessage: t('No popular stories found for this filter.'),
        isFirst: true,
      })}

      {/* ──── TRENDING STORIES ──── */}
      {renderSection({
        title: t('Trending Stories'),
        sectionStories: trendingStories,
        emptyMessage: t('No trending stories found for this filter.'),
      })}

      {/* ──── LATEST STORIES ──── */}
      {renderSection({
        title: t('Latest Stories'),
        sectionStories: latestStories,
        emptyMessage: t('No latest stories found for this filter.'),
        maxPerGroup: 8,
      })}

      {/* ──── LONG STORIES ──── */}
      {renderSection({
        title: t('Long Stories'),
        sectionStories: longStories,
        emptyMessage: t('No long stories found for this filter.'),
        viewAllHref: '/long-stories',
      })}

      {/* ──── SHORT STORIES ──── */}
      {renderSection({
        title: t('Short Stories'),
        sectionStories: shortStories,
        emptyMessage: t('No short stories found for this filter.'),
        viewAllHref: '/short-stories',
      })}

      {/* ──── NOVELS ──── */}
      {renderSection({
        title: t('Novels'),
        sectionStories: novels,
        emptyMessage: t('No novels found for this filter.'),
        viewAllHref: '/novels',
      })}

      {/* ──── FUN STORIES ──── */}
      {renderSection({
        title: t('Fun Stories'),
        sectionStories: funStories,
        emptyMessage: t('No fun stories found for this filter.'),
        viewAllHref: '/fun-stories',
      })}

      {/* ──── COMEDY STORIES ──── */}
      {renderSection({
        title: t('Comedy Stories'),
        sectionStories: comedyStories,
        emptyMessage: t('No comedy stories found for this filter.'),
        viewAllHref: '/comedy-stories',
      })}

      {/* ──── COMPACT GENRES (ADDITIONAL DISCOVERY) ──── */}
      <section id="genres" className="section genres-section bg-cream">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">{t('Discover by Genre')}</h2>
          </div>
          <div className="genre-chips-container">
            {genres.map((genre) => (
              <button
                key={genre.id}
                className="genre-chip"
                onClick={() => openGenreModal(genre)}
              >
                <span className="genre-emoji">
                  {genre.iconName === 'Sparkles' && '✨'}
                  {genre.iconName === 'Heart' && '❤️'}
                  {genre.iconName === 'Compass' && '🧭'}
                  {genre.iconName === 'Zap' && '⚡'}
                  {genre.iconName === 'Cpu' && '🤖'}
                  {genre.iconName === 'Ghost' && '👻'}
                  {genre.iconName === 'Map' && '🗺️'}
                  {genre.iconName === 'BookOpen' && '📖'}
                  {genre.iconName === 'Globe' && '🌍'}
                  {genre.iconName === 'Feather' && '🪶'}
                  {genre.iconName === 'Clock' && '⏱️'}
                </span>
                {genre.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      <style jsx>{`
        .section {
          padding: 40px 0;
        }

        .pt-0 {
          padding-top: 20px;
        }

        @media (min-width: 768px) {
          .section {
            padding: 60px 0;
          }
          .pt-0 {
            padding-top: 30px;
          }
        }

        .section-header {
          margin-bottom: 24px;
        }

        .section-title {
          font-family: var(--font-serif);
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        @media (min-width: 768px) {
          .section-title {
            font-size: 1.8rem;
          }
        }

        /* ── Compact Navigation ── */
        .compact-story-nav {
          background: #fff;
          border-bottom: 1px solid var(--border-light);
          padding: 12px 0;
          position: sticky;
          top: 64px; /* below header */
          z-index: 90;
        }

        .story-nav-list {
          display: flex;
          list-style: none;
          gap: 16px;
          margin: 0;
          padding: 0;
          overflow-x: auto;
          white-space: nowrap;
          scrollbar-width: none; /* Firefox */
        }

        .story-nav-list::-webkit-scrollbar {
          display: none; /* Safari and Chrome */
        }

        .story-nav-btn {
          background: none;
          border: none;
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--text-secondary);
          padding: 6px 12px;
          border-radius: var(--radius-full);
          cursor: pointer;
          transition: var(--transition-fast);
        }

        .story-nav-btn.active {
          background: var(--royal-blue);
          color: #fff;
        }

        .story-nav-btn:hover:not(.active) {
          background: var(--bg-light-blue);
          color: var(--royal-blue);
        }

        /* ── Language Filter ── */
        .language-filter-section {
          padding: 24px 0 16px;
          background: var(--bg-main);
        }

        .language-filter-wrapper {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          background: #fff;
          padding: 8px 16px;
          border-radius: var(--radius-full);
          border: 1px solid var(--border-color);
        }

        .language-label {
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .select-wrapper {
          position: relative;
        }

        .language-select {
          appearance: none;
          background: transparent;
          border: none;
          font-size: 0.95rem;
          font-weight: 700;
          color: var(--text-primary);
          padding-right: 24px;
          cursor: pointer;
          outline: none;
        }

        .select-wrapper::after {
          content: '▼';
          font-size: 0.6rem;
          position: absolute;
          right: 0;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-primary);
          pointer-events: none;
        }

        /* ── Separated Language Groups ── */
        .language-groups-stack {
          display: flex;
          flex-direction: column;
          gap: 28px;
        }

        .language-group-header {
          display: flex;
          align-items: center;
          margin-bottom: 14px;
        }

        .language-group-badge {
          display: inline-flex;
          align-items: center;
          padding: 5px 14px;
          border-radius: var(--radius-full);
          font-size: 0.85rem;
          font-weight: 700;
          letter-spacing: 0.02em;
        }

        .language-group-badge.english {
          background: var(--bg-light-blue);
          color: var(--royal-blue);
          border: 1px solid rgba(30, 58, 138, 0.15);
        }

        .language-group-badge.telugu {
          background: #fef3c7;
          color: #92400e;
          border: 1px solid rgba(146, 64, 14, 0.18);
        }

        .language-group-badge.other {
          background: #f3f4f6;
          color: var(--text-secondary);
          border: 1px solid var(--border-color);
        }

        /* ── Stories Carousel ── */
        .carousel-container {
          position: relative;
          width: 100%;
        }

        .stories-carousel {
          display: flex;
          gap: 16px;
          overflow-x: auto;
          scroll-snap-type: x mandatory;
          padding-bottom: 16px;
          scrollbar-width: thin;
        }

        .carousel-item {
          flex: 0 0 280px;
          scroll-snap-align: start;
          height: 100%;
        }
        
        .carousel-item :global(.scroll-observer-wrapper) {
          height: 100%;
        }

        @media (min-width: 640px) {
          .carousel-item {
            flex: 0 0 300px;
          }
        }

        .section-header-flex {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }

        .view-all-link {
          font-size: 0.95rem;
          font-weight: 600;
          color: var(--royal-blue);
          text-decoration: none;
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .view-all-link:hover {
          text-decoration: underline;
        }


        .empty-state {
          padding: 40px 20px;
          text-align: center;
          background: #fff;
          border-radius: var(--radius-md);
          border: 1px dashed var(--border-color);
          color: var(--text-muted);
          font-size: 0.95rem;
        }

        /* ── Compact Genres (Chips) ── */
        .genres-section {
          background: var(--bg-cream);
        }

        .genre-chips-container {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }

        .genre-chip {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: #fff;
          border: 1px solid var(--border-color);
          padding: 8px 16px;
          border-radius: var(--radius-full);
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--text-primary);
          cursor: pointer;
          transition: var(--transition-fast);
        }

        .genre-chip:hover {
          background: var(--bg-light-blue);
          border-color: var(--royal-blue);
          color: var(--royal-blue);
        }

        .genre-emoji {
          font-size: 1.1rem;
        }
      `}</style>
    </>
  );
}
