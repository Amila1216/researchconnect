import { Picture } from './Picture'
import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Cpu,
  FileText,
  FlaskConical,
  GraduationCap,
  HeartPulse,
  Landmark,
  Layers,
  LayoutGrid,
  Leaf,
  List,
  ListFilter,
  LockKeyhole,
  Mail,
  MapPin,
  Microscope,
  Paperclip,
  Search,
  SearchX,
  Send,
  Sprout,
  Trophy,
  Users,
  X,
} from 'lucide-react'
import { saveFile } from './files'
import './discovery.css'

const availability = {
  available: 'Available for new mentees',
  soon: 'Available soon',
  unavailable: 'Not available',
}
const fields = [
  ['area', 'Research Area', Layers],
  ['university', 'University', GraduationCap],
  ['department', 'Department', Landmark],
  ['country', 'Country', MapPin],
]
const unique = (values) => [...new Set(values.filter(Boolean))].sort()
const valuesFor = (mentors, key) => unique(mentors.map((mentor) => mentor[key]))

function Canvas({ children, className = '' }) {
  return (
    <main className={'md-page ' + className}>
      <div className="md-wash" aria-hidden="true" />
      <div className="md-shell">{children}</div>
    </main>
  )
}

function Heading({ title, highlight, description, children }) {
  return (
    <header className="md-heading">
      <h1>
        {title} <span>{highlight}</span>
      </h1>
      <i className="md-line" />
      <p>{description}</p>
      {children}
    </header>
  )
}

function Tags({ tags }) {
  return (
    <ul className="md-tags">
      {tags.map((tag) => (
        <li key={tag}>{tag}</li>
      ))}
    </ul>
  )
}

function MentorCard({ mentor, from }) {
  const path = '#/mentors/' + mentor.id
  const suffix = from ? 'from=' + encodeURIComponent(from) : ''
  return (
    <article className="md-mentor md-card">
      <Picture className="md-portrait" src={mentor.photo} alt={mentor.name} />
      <div className="md-mentor-body">
        <span className="md-demo">Demo Content</span>
        <h3>{mentor.name}</h3>
        <p>
          {mentor.university}, {mentor.country}
        </p>
        <i className="md-line" />
        <Tags tags={mentor.tags.slice(0, 3)} />
        <span className={'md-status md-status-' + mentor.availability}>
          <CalendarDays />
          {availability[mentor.availability]}
        </span>
      </div>
      <div className="md-mentor-actions">
        <a className="md-btn md-outline" href={path + (suffix ? '?' + suffix : '')}>
          View Profile
        </a>
        <a className="md-btn" href={path + '?request=1' + (suffix ? '&' + suffix : '')}>
          Request Guidance <ChevronRight />
        </a>
      </div>
    </article>
  )
}

function filterMentors(mentors, query) {
  const terms = (query.get('q') || '').toLowerCase().trim().split(/\s+/)
  const selected = query.getAll('availability')
  const results = mentors.filter((mentor) => {
    if (selected.length && !selected.includes(mentor.availability)) return false
    if (!fields.every(([key]) => !query.get(key) || query.get(key) === mentor[key])) return false
    const text = [
      mentor.name,
      mentor.area,
      mentor.department,
      mentor.university,
      mentor.country,
      mentor.title,
      ...mentor.tags,
    ]
      .join(' ')
      .toLowerCase()
    return terms.every((term) => text.includes(term))
  })
  switch (query.get('sort')) {
    case 'name':
      return results.sort((a, b) => a.name.localeCompare(b.name))
    case 'availability': {
      const order = Object.keys(availability)
      return results.sort((a, b) => order.indexOf(a.availability) - order.indexOf(b.availability))
    }
    default:
      return results
  }
}

function Directory({ mentors, query, go }) {
  const [filtersOpen, setFiltersOpen] = useState(false)
  const filters = useRef(null)
  const search = useRef(null)
  const list = query.get('view') === 'list'
  const results = filterMentors(mentors, query)

  function navigate(params) {
    go('/mentors' + (params.size ? '?' + params : ''))
  }
  function apply(event) {
    event.preventDefault()
    const params = new URLSearchParams(new FormData(filters.current))
    for (const [key, value] of [...params]) if (!value) params.delete(key)
    const value = search.current.value.trim()
    if (value) params.set('q', value)
    for (const key of ['view', 'sort']) if (query.get(key)) params.set(key, query.get(key))
    setFiltersOpen(false)
    navigate(params)
  }
  function clear() {
    filters.current.reset()
    search.current.value = ''
    setFiltersOpen(false)
    go('/mentors')
  }
  function setOption(key, value) {
    const next = new URLSearchParams(query)
    if (value) next.set(key, value)
    else next.delete(key)
    navigate(next)
  }

  return (
    <Canvas>
      <Heading
        title="Find your academic"
        highlight="mentor"
        description="Discover verified academic mentors, explore their expertise, and request guidance to advance your research journey."
      >
        <form className="md-search" role="search" onSubmit={apply}>
          <Search />
          <input
            ref={search}
            type="search"
            defaultValue={query.get('q') || ''}
            aria-label="Search mentors"
            placeholder="Search mentors by name, expertise, or keywords (e.g., machine learning, climate change, public policy)"
          />
          <button type="submit" className="md-btn">
            Search
          </button>
        </form>
      </Heading>
      <div className="md-layout">
        <button
          className="md-btn md-outline md-toggle"
          aria-controls="mentor-filters"
          aria-expanded={filtersOpen}
          onClick={() => setFiltersOpen(!filtersOpen)}
        >
          <ListFilter /> {filtersOpen ? 'Hide Filters' : 'Filter Mentors'}
        </button>
        <form
          ref={filters}
          id="mentor-filters"
          className={'md-filter md-card' + (filtersOpen ? ' md-open' : '')}
          onSubmit={apply}
        >
          <div className="md-filter-title">
            <h2>
              <ListFilter /> Filter Mentors
            </h2>
            <button type="button" className="md-clear" onClick={clear}>
              Clear All
            </button>
          </div>
          {fields.map(([key, label, Icon]) => (
            <label key={key} className="md-filter-control">
              <span className="md-filter-label">
                <Icon /> {label}
              </span>
              <select defaultValue={query.get(key) || ''} name={key}>
                <option value="">Select {label.toLowerCase()}</option>
                {valuesFor(mentors, key).map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>
          ))}
          <fieldset>
            <legend>
              <span className="md-filter-label">
                <CalendarDays /> Availability
              </span>
            </legend>
            {Object.entries(availability).map(([key, label]) => (
              <label className="md-check" key={key}>
                <input
                  type="checkbox"
                  name="availability"
                  value={key}
                  defaultChecked={query.getAll('availability').includes(key)}
                />
                {label}
              </label>
            ))}
          </fieldset>
          <button className="md-btn" type="submit">
            Apply Filters
          </button>
        </form>
        <section className="md-results" aria-label="Mentor search results">
          <div className="md-result-toolbar">
            <h2 aria-live="polite">
              {results.length} mentor{results.length === 1 ? '' : 's'} found
            </h2>
            <label className="md-sort">
              Sort by
              <select
                value={query.get('sort') || ''}
                onChange={(event) => setOption('sort', event.target.value)}
              >
                <option value="">Relevance</option>
                <option value="name">Name (A–Z)</option>
                <option value="availability">Availability</option>
              </select>
            </label>
            <div className="md-display" role="group" aria-label="Results layout">
              <button aria-label="Grid view" aria-pressed={!list} onClick={() => setOption('view', '')}>
                <LayoutGrid />
              </button>
              <button
                aria-label="List view"
                aria-pressed={list}
                onClick={() => setOption('view', 'list')}
              >
                <List />
              </button>
            </div>
          </div>
          {results.length ? (
            <div className={'md-grid' + (list ? ' md-list' : '')}>
              {results.map((mentor) => (
                <MentorCard key={mentor.id} mentor={mentor} from={query.toString()} />
              ))}
            </div>
          ) : (
            <div className="md-card md-empty">
              <SearchX />
              <h3>No matching mentors</h3>
              <p>Try a different keyword or broaden your filters.</p>
              <button className="md-btn" onClick={clear}>
                Clear search and filters
              </button>
            </div>
          )}
        </section>
      </div>
    </Canvas>
  )
}

export function Discovery(props) {
  return <Directory key={props.query.toString()} {...props} />
}

function subjectIcon(area) {
  if (/environment|climate/i.test(area)) return Leaf
  if (/computer|machine|data/i.test(area)) return Cpu
  if (/health|medicin/i.test(area)) return HeartPulse
  if (/agricult|soil/i.test(area)) return Sprout
  if (/bio/i.test(area)) return Microscope
  return FlaskConical
}

export function ResearchAreas({ mentors }) {
  const [term, setTerm] = useState('')
  const subjects = valuesFor(mentors, 'area')
    .map((area) => {
      const matches = mentors.filter((mentor) => mentor.area === area)
      const tags = unique(matches.flatMap((mentor) => mentor.tags))
      return { area, tags, count: matches.length, Icon: subjectIcon(area) }
    })
    .filter(({ area, tags }) =>
      [area, ...tags].join(' ').toLowerCase().includes(term.trim().toLowerCase()),
    )
  return (
    <Canvas>
      <Heading
        title="Explore"
        highlight="research areas"
        description="Choose a subject to discover related topics and the mentors who work on them."
      >
        <div className="md-search" role="search">
          <Search />
          <input
            type="search"
            value={term}
            aria-label="Search research areas"
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Search by subject or topic"
          />
          <a href="#/mentors" className="md-btn">
            All Mentors <ArrowRight />
          </a>
        </div>
      </Heading>
      <div className="md-areas">
        {subjects.map(({ area, tags, count, Icon }) => (
          <a
            key={area}
            href={'#/mentors?area=' + encodeURIComponent(area)}
            className="md-subject md-card"
          >
            <span className="md-tile">
              <Icon />
            </span>
            <h2>{area}</h2>
            <Tags tags={tags} />
            <strong>
              View {count} mentor{count === 1 ? '' : 's'} <ArrowRight />
            </strong>
          </a>
        ))}
      </div>
      {!subjects.length && (
        <div className="md-card md-empty">
          <SearchX />
          <h2>No matching subjects</h2>
          <button className="md-btn" onClick={() => setTerm('')}>
            Show all subjects
          </button>
        </div>
      )}
    </Canvas>
  )
}

const openings = {
  available: 'Open for Requests',
  soon: 'Available Soon',
  unavailable: 'Not Available',
}
const choices = [
  ['Quick Research Guidance', 'Focused advice on a specific question, idea, or method (short-term).'],
  ['Research Mentorship', 'Ongoing guidance and support for a research project (longer-term).'],
]

function ProfileInfo({ mentor }) {
  const details = [
    [Compass, 'Availability', openings[mentor.availability]],
    [CalendarDays, 'Typical Response', 'Within 2–3 days'],
    [Users, 'Guidance Mode', 'Online / Virtual'],
  ]
  const stats = [
    [BookOpen, 'Publications', mentor.publications + '+'],
    [Layers, 'Research Projects', mentor.projects + '+'],
    [Users, 'Students Mentored', mentor.students + '+'],
    [Trophy, 'Research Awards', mentor.awards],
  ]
  return (
    <article className="md-card md-profile-info">
      <div className="md-intro">
        <div className="md-photo">
          <Picture
            src={mentor.id === 'anjali' ? './images/anjali.webp' : mentor.photo}
            alt={mentor.name}
          />
          <span>Demo Content</span>
        </div>
        <div>
          <h1>{mentor.name}</h1>
          <p>
            {mentor.title} ({mentor.area})
          </p>
          <i className="md-line" />
          <div className="md-degree">
            <Landmark />
            {mentor.university}
          </div>
          <div className="md-degree">
            <GraduationCap />
            <div>
              <strong>{mentor.degree}</strong>
              <small>{mentor.qualifications}</small>
            </div>
          </div>
        </div>
      </div>
      <div className="md-facts">
        {details.map(([Icon, label, value]) => (
          <div key={label}>
            <Icon />
            <span>
              {label}
              <strong>{value}</strong>
            </span>
          </div>
        ))}
      </div>
      <section>
        <h2>Expertise</h2>
        <Tags tags={mentor.tags} />
      </section>
      <section>
        <h2>Academic Bio</h2>
        <p>{mentor.bio}</p>
      </section>
      <div className="md-stats">
        {stats.map(([Icon, label, value]) => (
          <div key={label}>
            <Icon />
            <span>
              <strong>{value}</strong>
              {label}
            </span>
          </div>
        ))}
      </div>
    </article>
  )
}

function Attachments({ files, setFiles }) {
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)
  function addFiles(selection) {
    setDragging(false)
    const next = Array.from(selection)
    if (next.length + files.length > 3) return setError('Attach up to three files in total.')
    if (next.some((file) => !/\.(pdf|docx?|pptx?|zip)$/i.test(file.name))) {
      return setError('Choose a PDF, Word, PowerPoint, or ZIP file.')
    }
    if (next.some((file) => file.size > 10 * 1024 * 1024))
      return setError('Each attachment must be 10 MB or smaller.')
    if (next.some((file) => file.size === 0)) return setError('Empty files cannot be attached.')
    setError('')
    setFiles([...files, ...next])
  }
  return (
    <div className="md-file-field">
      <label htmlFor="guidance-files" className="md-label">
        Attachments <span>(Optional)</span>
      </label>
      <label
        className={'md-dropzone' + (dragging ? ' md-dragging' : '')}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          addFiles(event.dataTransfer.files)
        }}
      >
        <input
          type="file"
          id="guidance-files"
          multiple
          accept=".pdf,.doc,.docx,.ppt,.pptx,.zip"
          onChange={(event) => {
            addFiles(event.target.files)
            event.target.value = ''
          }}
        />
        <Paperclip />
        <span>
          <b>Choose files</b> or drag &amp; drop here
          <small>PDF, DOC, DOCX, PPT, PPTX, or ZIP (Max 10 MB each, up to 3 files)</small>
        </span>
      </label>
      {files.map((file, i) => (
        <div className="md-file" key={i}>
          <FileText />
          <span>{file.name}</span>
          <button
            type="button"
            aria-label={'Remove ' + file.name}
            onClick={() => {
              setFiles(files.filter((_, index) => i !== index))
              setError('')
            }}
          >
            <X />
          </button>
        </div>
      ))}
      {error && (
        <p role="alert" className="md-error">
          {error}
        </p>
      )}
    </div>
  )
}

function TextField({ label, name, limit, placeholder }) {
  const [text, setText] = useState('')
  return (
    <label className="md-field md-counter">
      <span className="md-label">
        {label} <b>*</b>
      </span>
      <textarea
        required
        rows={3}
        name={name}
        maxLength={limit}
        value={text}
        placeholder={placeholder}
        onChange={(event) => {
          const value = event.target.value
          event.target.setCustomValidity(value && !value.trim() ? 'Enter a response.' : '')
          setText(value)
        }}
      />
      <small>
        {text.length} / {limit}
      </small>
    </label>
  )
}

function Guidance({ mentor, mentors, db, update, toast, query }) {
  const panel = useRef(null)
  const [files, setFiles] = useState([])
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const pending = db.requests.find(
    (req) => req.mine && req.mentorId === mentor.id && req.status === 'pending',
  )
  const closed = mentor.availability === 'unavailable'
  const requested = query.get('request') === '1'
  const subjects = [...new Set([mentor.area, ...mentor.tags, ...valuesFor(mentors, 'area')])]

  useEffect(() => {
    if (!requested) return
    const frame = requestAnimationFrame(() => {
      const form = panel.current
      if (!form) return
      if (window.matchMedia('(max-width: 1000px)').matches) form.scrollIntoView({ block: 'start' })
      form.querySelector('select, a')?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [requested])

  async function submit(event) {
    event.preventDefault()
    if (sending || pending || closed) return
    setSending(true)
    setError('')
    const form = new FormData(event.currentTarget)
    try {
      const id = crypto.randomUUID()
      const request = {
        id,
        student: 'Student ' + id.slice(0, 5).toUpperCase(),
        mentorId: mentor.id,
        date: new Date().toISOString(),
        mine: true,
        status: 'pending',
        area: form.get('area'),
        topic: form.get('topic').trim(),
        type: form.get('type'),
        question: form.get('question').trim(),
        support: form.get('support').trim(),
        files: await Promise.all(files.map(saveFile)),
      }
      update({ requests: [request, ...db.requests], role: 'student', mentorId: mentor.id })
      toast('Guidance request sent to ' + mentor.name + '.')
    } catch {
      setError(
        'The request could not be saved on this device. Check browser storage or try again without attachments.',
      )
    } finally {
      setSending(false)
    }
  }

  if (pending || closed) {
    return (
      <section className="md-card md-empty md-guidance" ref={panel}>
        {pending ? <CheckCircle2 /> : <CalendarDays />}
        <h2>{pending ? 'Request pending' : 'Requests are closed'}</h2>
        <p>
          {pending
            ? 'Your guidance request to ' +
              mentor.name +
              ' is awaiting a response. Messaging opens after acceptance.'
            : mentor.name + ' is currently unavailable. Explore other mentors in this research area.'}
        </p>
        {pending ? (
          <a href="#/student/requests" className="md-btn">
            View My Requests <ArrowRight />
          </a>
        ) : (
          <a href={'#/mentors?area=' + encodeURIComponent(mentor.area)} className="md-btn">
            Browse Mentors <ArrowRight />
          </a>
        )}
      </section>
    )
  }

  return (
    <form className="md-card md-guidance" aria-label="Request guidance" ref={panel} onSubmit={submit}>
      <header className="md-guidance-head">
        <span className="md-tile">
          <Mail />
        </span>
        <div>
          <h2>Request Guidance</h2>
          <p>
            {mentor.availability === 'soon'
              ? 'Join the request queue for '
              : 'Send a guidance request to '}
            {mentor.name}.
          </p>
        </div>
      </header>
      <label className="md-field">
        <span className="md-label">
          Research Area <b>*</b>
        </span>
        <select name="area" required defaultValue="">
          <option value="" disabled>
            Select a research area
          </option>
          {subjects.map((area) => (
            <option key={area}>{area}</option>
          ))}
          <option>Other</option>
        </select>
      </label>
      <label className="md-field">
        <span className="md-label">
          Research Topic <span>(Optional)</span>
        </span>
        <input
          name="topic"
          maxLength={180}
          placeholder={
            mentor.id === 'anjali'
              ? 'e.g., Climate-resilient water management in rural communities'
              : 'e.g., ' + mentor.tags[0] + ' in Sri Lanka'
          }
        />
      </label>
      <fieldset>
        <legend className="md-label">
          Guidance Type <b>*</b>
        </legend>
        <div className="md-choices">
          {choices.map(([label, description], i) => (
            <label key={label} className="md-choice">
              <input type="radio" value={label} name="type" required defaultChecked={!i} />
              <span>
                <strong>{label}</strong>
                {description}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <TextField
        label="Research Question"
        name="question"
        limit={500}
        placeholder="Briefly describe the question, problem, or idea you would like guidance on."
      />
      <TextField
        label="Expected Support"
        name="support"
        limit={300}
        placeholder="What kind of guidance or support do you expect? (e.g., refining the topic, research design, methods, data analysis, literature, etc.)"
      />
      <Attachments files={files} setFiles={setFiles} />
      {error && (
        <p className="md-error" role="alert">
          {error}
        </p>
      )}
      <div className="md-send">
        <div>
          <LockKeyhole />
          <span>
            <strong>Messages are unlocked only after your request is accepted</strong>
            Once accepted, you can chat with your mentor and share research materials.
          </span>
        </div>
        <button className="md-btn" type="submit" disabled={sending}>
          <Send /> {sending ? 'Sending…' : 'Send Request'}
        </button>
      </div>
    </form>
  )
}

export function MentorProfile(props) {
  const { mentors, id, query } = props
  const mentor = mentors.find((item) => item.id === id)
  const from = new URLSearchParams(query.get('from') || '')
  return (
    <Canvas className="md-profile">
      <a className="md-back" href={'#/mentors' + (from.size ? '?' + from : '')}>
        <ChevronLeft /> Back to Mentors
      </a>
      {mentor ? (
        <div className="md-profile-grid">
          <ProfileInfo mentor={mentor} />
          <Guidance key={id} {...props} mentor={mentor} />
        </div>
      ) : (
        <div className="md-card md-empty">
          <SearchX />
          <h1>Mentor not found</h1>
        </div>
      )}
    </Canvas>
  )
}
