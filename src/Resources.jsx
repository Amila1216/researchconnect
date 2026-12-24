import { Picture } from './Picture'
import { useEffect, useState } from 'react'
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  BookOpenCheck,
  CalendarDays,
  ChevronRight,
  CirclePlay,
  ExternalLink,
  FileSearch,
  GraduationCap,
  Layers,
  LibraryBig,
  MapPin,
  MessageSquareQuote,
  Search,
  SearchCheck,
  UsersRound,
  X,
} from 'lucide-react'
import { guides, tools, workshops } from './learning'
import { Modal } from './Modal'
import './resources.css'

const filters = [
  ['all', 'All Resources'],
  ['literature', 'Literature & Discovery', BookOpen],
  ['tools', 'Research Tools', Layers],
  ['guides', 'Learning Guides', GraduationCap],
  ['workshops', 'Workshops & Training', CirclePlay],
  ['support', 'Academic Support', Bookmark],
]
const icons = {
  basics: LibraryBig,
  gaps: SearchCheck,
  review: FileSearch,
  citations: MessageSquareQuote,
  proposal: BookOpenCheck,
  support: UsersRound,
}

function Save({ item, db, update, toast }) {
  const saved = db.saved.includes(item.id)
  const Icon = saved ? BookmarkCheck : Bookmark
  const label = saved ? 'Remove from saved' : 'Save resource'
  return (
    <button
      type="button"
      aria-label={label + ' · ' + item.title}
      title={label}
      className="rs-save"
      aria-pressed={saved}
      onClick={() => {
        update({ saved: saved ? db.saved.filter((id) => id !== item.id) : [...db.saved, item.id] })
        toast(saved ? 'Removed from saved resources.' : 'Saved to your resources.')
      }}
    >
      <Icon size={18} />
    </button>
  )
}

export function Resources({ db, update, go, toast, query }) {
  const category = query.get('category') || 'all'
  const savedOnly = query.has('saved')
  const term = query.get('q') || ''
  const [search, setSearch] = useState(term)
  const [expanded, setExpanded] = useState(false)
  useEffect(() => setSearch(term), [term])
  const open = [...guides, ...workshops].find((item) => item.id === query.get('open'))
  const booked = open && db.bookings.includes(open.id)
  const change = (patch) => {
    const params = new URLSearchParams(query)
    for (const [key, val] of Object.entries(patch)) {
      if (val) params.set(key, val)
      else params.delete(key)
    }
    go('/resources' + (params.size ? '?' + params : ''))
  }
  const match = (item) =>
    (category === 'all' || category === item.category) &&
    (!savedOnly || db.saved.includes(item.id)) &&
    term
      .toLowerCase()
      .trim()
      .split(/\s+/)
      .every((word) =>
        [item.title, item.category, item.description, ...(item.steps || [])]
          .join(' ')
          .toLowerCase()
          .includes(word),
      )
  const sites = tools.filter(match)
  const learning = [...guides, ...workshops].filter(match)
  const compact = category === 'all' && !term && !savedOnly && !expanded
  const saveProps = { db, update, toast }
  return (
    <main className="rs-page">
      <div className="rs-top">
        <header>
          <h1>
            Research resources &amp; <span>learning hub</span>
          </h1>
          <i className="rc-line" />
          <p>
            Access trusted academic resources, practical guides and skill-building opportunities to
            strengthen your research journey.
          </p>
          <form
            className="rs-search"
            onSubmit={(e) => {
              e.preventDefault()
              change({ q: search.trim() })
            }}
          >
            <Search />
            <input
              type="search"
              placeholder="Search resources, tools, guides, or topics (e.g., literature review, citation, research gaps)"
              aria-label="Search resources"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                if (!e.target.value) change({ q: null })
              }}
            />
            <button className="btn">Search</button>
          </form>
          <nav aria-label="Resource categories">
            {filters.map(([value, label, Icon]) => (
              <button
                key={value}
                aria-pressed={category === value}
                onClick={() => change({ category: value === 'all' ? null : value })}
              >
                {Icon && <Icon />}
                {label}
              </button>
            ))}
          </nav>
          {(savedOnly || term) && (
            <div className="rs-active">
              {savedOnly && (
                <button onClick={() => change({ saved: null })}>
                  Saved resources <X size={18} />
                </button>
              )}
              {term && (
                <button onClick={() => change({ q: null })}>
                  Search for “{term}” <X size={18} />
                </button>
              )}
            </div>
          )}
        </header>
        {!!sites.length && (
          <section className="rs-sites" aria-label="Academic websites">
            {sites.map((item) => (
              <article className="card" key={item.id}>
                <div>
                  <h2>
                    <Picture
                      alt={['pubmed', 'orcid'].includes(item.id) ? item.title : ''}
                      src={'./images/' + item.id + '.webp'}
                    />
                    {!['pubmed', 'orcid'].includes(item.id) && item.title}
                  </h2>
                  <i className="rc-line" />
                  <p>{item.description}</p>
                </div>
                <Save item={item} {...saveProps} />
                <a className="btn outline" href={item.href} target="_blank" rel="noopener noreferrer">
                  <ExternalLink /> Visit Official Website
                </a>
              </article>
            ))}
          </section>
        )}
        {!sites.length && !learning.length && (
          <div className="rs-empty card">
            <h2>No matching resources</h2>
            <p>Try another search or clear the filters.</p>
            <button className="btn" onClick={() => go('/resources')}>
              Clear all
            </button>
          </div>
        )}
      </div>
      {!!learning.length && (
        <section className="rs-learn">
          <header>
            <div>
              <h2>{category === 'workshops' ? 'Upcoming workshops' : 'Learning & skill building'}</h2>
              <p>
                Build essential research skills with practical guides, examples and upcoming learning
                opportunities.
              </p>
              <i className="rc-line" />
            </div>
            {!savedOnly && !term && category === 'all' && (
              <button onClick={() => setExpanded(!expanded)}>
                {expanded ? 'Show Fewer Resources' : 'View All Learning Resources'}{' '}
                <ChevronRight size={19} />
              </button>
            )}
          </header>
          <div className="rs-learn-list">
            {(compact ? learning.slice(0, 4) : learning).map((item) => {
              const Icon = icons[item.id] || CalendarDays
              return (
                <button className="card" key={item.id} onClick={() => change({ open: item.id })}>
                  <span>
                    <Icon />
                  </span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.date || item.description}</p>
                    <small>
                      {item.date
                        ? db.bookings.includes(item.id)
                          ? 'Registered'
                          : 'Demo workshop'
                        : 'Illustrative Guide'}
                    </small>
                  </div>
                  <ChevronRight />
                </button>
              )
            })}
            {compact && (
              <button className="card" onClick={() => change({ category: 'workshops' })}>
                <span>
                  <CalendarDays />
                </span>
                <div>
                  <h3>Upcoming Workshops</h3>
                  <p>Live and online sessions on research methods, academic writing, tools and more.</p>
                  <small>Illustrative Event</small>
                </div>
                <ChevronRight />
              </button>
            )}
          </div>
        </section>
      )}
      {open && (
        <Modal title={open.title} close={() => change({ open: null })}>
          {open.date && (
            <p>
              <CalendarDays size={19} /> {open.date} · {open.time}
              <br />
              <MapPin size={19} /> {open.location}
            </p>
          )}
          <p>{open.description}</p>
          {open.steps && (
            <ol>
              {open.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          )}
          {open.date && (
            <small>This is a sample event. Your registration is saved only in this browser.</small>
          )}
          <footer>
            <Save {...saveProps} item={open} />
            {open.date ? (
              <button
                className="btn"
                onClick={() => {
                  update({
                    bookings: booked
                      ? db.bookings.filter((id) => id !== open.id)
                      : [...db.bookings, open.id],
                  })
                  toast(
                    booked
                      ? 'Demo registration cancelled.'
                      : 'Workshop registration saved on this device.',
                  )
                }}
              >
                {booked ? 'Cancel registration' : 'Register for workshop'}
              </button>
            ) : (
              <a href="#/mentors" className="btn">
                Find a Mentor
              </a>
            )}
          </footer>
        </Modal>
      )}
    </main>
  )
}
