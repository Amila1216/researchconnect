import { Picture } from './Picture'
import { useEffect, useState } from 'react'
import {
  BookOpen,
  Bookmark,
  CalendarDays,
  Check,
  ChevronRight,
  CircleCheck,
  CircleX,
  Clock,
  ExternalLink,
  FlaskConical,
  Handshake,
  House,
  Info,
  Laptop,
  Layers,
  Leaf,
  Lightbulb,
  MessageCircle,
  MessageSquare,
  Paperclip,
  Search,
  Send,
  SquareCheck,
  UserRound,
  UserRoundPlus,
  Users,
  X,
} from 'lucide-react'
import { downloadFile } from './files.js'
import { Modal } from './Modal'
import './dashboards.css'

const studentSections = [
  [House, 'Overview', '/student'],
  [Search, 'Find a Mentor', '/mentors'],
  [Handshake, 'My Requests', '/student/requests'],
  [Users, 'My Mentors', '/student/mentors'],
  [MessageCircle, 'Messages', '/messages'],
  [Bookmark, 'Saved Resources', '/resources?saved=1'],
  [CalendarDays, 'Workshops', '/resources?category=workshops'],
  [UserRound, 'Profile', '/student/profile'],
]

const mentorSections = [
  [House, 'Overview', '/mentor'],
  [UserRoundPlus, 'New Requests', '/mentor/requests'],
  [Users, 'Active Mentees', '/mentor/mentees'],
  [MessageSquare, 'Messages', '/messages'],
  [CircleCheck, 'Completed', '/mentor/completed'],
  [CalendarDays, 'Availability', '/mentor/availability'],
  [UserRound, 'Profile', '/mentor/profile'],
]

const statusLabels = {
  pending: ['Pending', Clock],
  accepted: ['Accepted', CircleCheck],
  declined: ['Declined', CircleX],
  completed: ['Completed', CircleCheck],
}

function Status({ status }) {
  const [label, Icon] = statusLabels[status]
  return (
    <span className={'db-badge db-' + status}>
      <Icon />
      {label}
    </span>
  )
}

function PortalLayout({ mentor, section = 'overview', pending, go, children }) {
  const links = mentor ? mentorSections : studentSections
  const path = links[0][2] + (section && section !== 'overview' ? '/' + section : '')
  return (
    <div className={'db-page ' + (mentor ? 'db-mentor' : 'db-student')}>
      <aside className="db-sidebar">
        {mentor && (
          <a className="db-identity" href="#/mentor/profile">
            <Picture src={mentor.photo} alt="" />
            <div>
              <h3>{mentor.name}</h3>
              <p className="db-stripe">Mentor Portal</p>
            </div>
          </a>
        )}
        <nav aria-label={mentor ? 'Mentor portal' : 'Student portal'}>
          {links.map(([Icon, label, url]) => (
            <a key={url} href={'#' + url} aria-current={url === path ? 'page' : undefined}>
              <Icon /> {label}
              {url === '/mentor/requests' && pending > 0 && <small>{pending}</small>}
            </a>
          ))}
        </nav>
        <label className="db-mobile-picker">
          {mentor ? 'Mentor portal' : 'Student portal'}
          <select value={path} onChange={(event) => go(event.target.value)}>
            {links.map(([, label, url]) => (
              <option key={url} value={url}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </aside>
      <main className="db-content">{children}</main>
    </div>
  )
}

function Title({ children, subtitle, actions }) {
  return (
    <div className="db-title">
      <div>
        <h1 className="db-stripe">{children}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions && <div className="db-title-actions">{actions}</div>}
    </div>
  )
}

function More({ path, children }) {
  return (
    <a className="db-link" href={'#' + path}>
      {children} <ChevronRight />
    </a>
  )
}

function Stat({ icon: Icon, label, count, path }) {
  return (
    <a className="db-card db-stat" href={'#' + path}>
      <span className="db-stat-icon">
        <Icon />
      </span>
      <div>
        {label}
        <strong>{count}</strong>
      </div>
      <ChevronRight />
    </a>
  )
}

function RequestInfo({ request, mentor, close, children }) {
  const [downloadError, setDownloadError] = useState(false)
  async function download(file) {
    try {
      setDownloadError(false)
      await downloadFile(file)
    } catch {
      setDownloadError(true)
    }
  }
  return (
    <Modal title="Request Details" close={close}>
      <div className="db-panel-head">
        <strong>{mentor ? mentor.name : request.student}</strong>
        <Status status={request.status} />
      </div>
      <dl className="db-details">
        <dt>Research area</dt>
        <dd>{request.area}</dd>
        {request.topic && (
          <>
            <dt>Research topic</dt>
            <dd>{request.topic}</dd>
          </>
        )}
        <dt>Guidance type</dt>
        <dd>{request.type}</dd>
        <dt>Research question</dt>
        <dd>{request.question}</dd>
        <dt>Expected support</dt>
        <dd>{request.support}</dd>
        {request.files?.length > 0 && (
          <>
            <dt>Attachments</dt>
            {request.files.map((file) => (
              <dd key={file.key}>
                <button className="db-link" onClick={() => download(file)}>
                  <Paperclip /> {file.name}
                </button>
              </dd>
            ))}
          </>
        )}
      </dl>
      {downloadError && <p role="alert">This attachment is unavailable on this device.</p>}
      <div className="db-buttons">
        {mentor && (
          <a className="db-button db-secondary" href={'#/mentors/' + mentor.id}>
            View Profile
          </a>
        )}
        {request.status === 'accepted' && (
          <a className="db-button" href={'#/messages/' + request.id}>
            <MessageCircle />
            Message
          </a>
        )}
        {children}
      </div>
    </Modal>
  )
}

function Recommended({ mentors }) {
  return (
    <section className="db-recommended">
      <div className="db-panel-head">
        <div>
          <h2>
            Recommended Mentors for You <small>(Demo Content)</small>
          </h2>
          <p>Mentors who match your research interests and academic goals.</p>
        </div>
        <More path="/mentors">View More Mentors</More>
      </div>
      <div className="db-triplet">
        {mentors.map((mentor) => (
          <a className="db-card db-recommendation" href={'#/mentors/' + mentor.id} key={mentor.id}>
            <Picture src={mentor.photo} alt="" />
            <div>
              <h3>{mentor.name}</h3>
              <p className="db-stripe">{mentor.area}</p>
              <div className="db-expertise">
                <span>
                  {mentor.tags
                    .slice(0, 3)
                    .filter((tag) => tag !== mentor.area)
                    .join(' • ')}
                </span>
                <ChevronRight />
              </div>
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}

function Guidance({ expanded = false }) {
  return (
    <div className={expanded ? 'db-tips' : 'db-guidance db-card'}>
      {!expanded && (
        <div className="db-guide-title">
          <Lightbulb />
          <div>
            <h2>Quick Guidance</h2>
            <p>Helpful steps to get the most from ResearchConnect.</p>
          </div>
        </div>
      )}
      <ul>
        <li>
          <SquareCheck />
          {expanded
            ? 'Start with a research question, then search by subject or keyword. Check each mentor’s expertise and availability.'
            : 'Find and explore mentors in your research areas.'}
        </li>
        <li>
          <SquareCheck />
          {expanded
            ? 'Choose quick guidance for a specific question or research mentorship for ongoing feedback. Include your topic and the support you need.'
            : 'Send a clear, concise mentorship request.'}
        </li>
        <li>
          <SquareCheck />
          {expanded
            ? 'Check My Requests for updates. Once accepted, open Messages to agree on goals, deadlines and how often to share your progress.'
            : 'Manage your requests and active mentorships.'}
        </li>
      </ul>
      <a className="db-button" href="#/mentors">
        <Search /> Find a Mentor Now <ChevronRight />
      </a>
    </div>
  )
}

function StudentRequests({ requests, mentors, open, recent, active, filter = '' }) {
  const [status, setStatus] = useState(Object.hasOwn(statusLabels, filter) ? filter : '')
  const rows = recent ? requests.slice(0, 3) : requests.filter((r) => !status || r.status === status)
  return (
    <section className="db-card db-requests">
      <div className="db-panel-head">
        {recent ? (
          <>
            <div>
              <h2>Recent Requests</h2>
              <p>Your latest mentorship requests and their current status.</p>
            </div>
            <More path="/student/requests">View All Requests</More>
          </>
        ) : (
          <>
            <h2>
              {rows.length} {rows.length === 1 ? 'request' : 'requests'}
            </h2>
            {!active && (
              <select
                value={status}
                aria-label="Filter by status"
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="">All statuses</option>
                {Object.entries(statusLabels).map(([key, [label]]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            )}
          </>
        )}
      </div>
      {rows.map((request) => {
        const mentor = mentors.find((m) => m.id === request.mentorId)
        const date = new Date(request.date).toLocaleDateString('en-US', { dateStyle: 'medium' })
        return (
          <button key={request.id} className="db-request" onClick={() => open(request)}>
            <Picture src={mentor.photo} alt="" />
            <span>
              <strong>{mentor.name}</strong>
              <small>{request.area}</small>
            </span>
            <span className="db-date">Requested on {date}</span>
            <Status status={request.status} />
            <ChevronRight />
          </button>
        )
      })}
      {!rows.length && (
        <p className="db-empty">
          No matching requests. <More path="/mentors">Explore mentors</More>
        </p>
      )}
    </section>
  )
}

function StudentProfile({ profile, update, toast }) {
  function save(event) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget))
    if (Object.values(values).some((value) => !value.trim()))
      return toast('Please complete all fields.')
    update({ profile: { ...profile, ...values, name: values.name.trim() } })
    toast('Profile saved on this device.')
  }
  return (
    <>
      <Title subtitle="Manage your details for this demo.">My Profile</Title>
      <form className="db-card db-profile" onSubmit={save}>
        {[
          ['name', 'Full name'],
          ['email', 'University email'],
          ['university', 'University'],
          ['country', 'Country'],
        ].map(([field, label]) => (
          <label key={field}>
            {label}
            <input
              type={field === 'email' ? 'email' : 'text'}
              name={field}
              defaultValue={profile[field]}
              maxLength={140}
              required
            />
          </label>
        ))}
        <button className="db-button" type="submit">
          Save changes
        </button>
      </form>
    </>
  )
}

export function StudentDashboard({ db, update, go, toast, section, mentors, query }) {
  const [dialog, setDialog] = useState(null)
  const requests = db.requests
    .filter((r) => r.mine)
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
  const active = requests.filter((r) => r.status === 'accepted')
  const pending = requests.filter((r) => r.status === 'pending')
  const interestedAreas = new Set(requests.map((r) => r.area))
  const recommendations = mentors
    .filter((m) => m.availability !== 'unavailable' && !pending.some((r) => r.mentorId === m.id))
    .sort((a, b) => Number(interestedAreas.has(b.area)) - Number(interestedAreas.has(a.area)))
    .slice(0, 3)
  const requestProps = { mentors, open: setDialog }
  useEffect(() => {
    setDialog(null)
  }, [section])
  return (
    <PortalLayout section={section} go={go}>
      {section === 'profile' ? (
        <StudentProfile profile={db.profile} update={update} toast={toast} />
      ) : section === 'requests' ? (
        <>
          <Title subtitle="Select a request to see its details and status.">My Requests</Title>
          <StudentRequests
            key={query?.get('status')}
            requests={requests}
            filter={query?.get('status')}
            {...requestProps}
          />
        </>
      ) : section === 'mentors' ? (
        <>
          <Title subtitle="Select an active mentorship to start a conversation.">My Mentors</Title>
          <StudentRequests requests={active} active {...requestProps} />
        </>
      ) : (
        <>
          <Title
            subtitle="Continue your research journey, connect with mentors, and make progress on your goals."
            actions={
              <>
                <button className="db-button db-secondary" onClick={() => setDialog('guide')}>
                  <BookOpen />
                  Quick Guidance
                </button>
                <a className="db-button" href="#/mentors">
                  <UserRoundPlus />
                  Find a Mentor <ChevronRight />
                </a>
              </>
            }
          >
            Welcome back, <span>{db.profile.name || 'Student'}.</span>
          </Title>
          <div className="db-triplet">
            <Stat
              icon={Send}
              label="Pending requests"
              count={pending.length}
              path="/student/requests?status=pending"
            />
            <Stat
              icon={Users}
              label="Active mentorships"
              count={active.length}
              path="/student/mentors"
            />
            <Stat
              icon={Bookmark}
              label="Saved resources"
              count={db.saved.length}
              path="/resources?saved=1"
            />
          </div>
          {recommendations.length > 0 && <Recommended mentors={recommendations} />}
          <div className="db-student-bottom">
            <StudentRequests requests={requests} {...requestProps} recent />
            <Guidance />
          </div>
          <p className="db-disclaimer">
            <Info />
            Demo content. People, profiles and requests are examples for illustration only.
          </p>
        </>
      )}
      {dialog === 'guide' ? (
        <Modal title="Quick Guidance" close={() => setDialog(null)}>
          <Guidance expanded />
        </Modal>
      ) : (
        dialog && (
          <RequestInfo
            request={dialog}
            mentor={mentors.find((m) => m.id === dialog.mentorId)}
            close={() => setDialog(null)}
          />
        )
      )}
    </PortalLayout>
  )
}

function Toggle({ label, value, change, disabled }) {
  return (
    <button
      className="db-toggle"
      disabled={disabled}
      role="switch"
      aria-checked={value}
      onClick={() => change(!value)}
    >
      {label}
      <span />
    </button>
  )
}

function Availability({ settings, active, save }) {
  const { enabled, paused, capacity } = settings
  const canReceive = enabled && !paused && active < capacity
  const note = !enabled
    ? 'New requests are turned off.'
    : paused
      ? 'New requests are paused.'
      : active >= capacity
        ? 'You have reached your current capacity.'
        : 'You are currently available to receive new mentorship requests.'
  return (
    <section className="db-card db-availability">
      <div>
        <h2>My Availability</h2>
        <p className="db-stripe">Control your mentorship availability and request settings.</p>
      </div>
      <div>
        <Toggle
          label="Available for new requests"
          value={enabled}
          change={(value) => save({ enabled: value, paused: false })}
        />
        <p className={'db-notice' + (canReceive ? ' is-open' : '')} aria-live="polite">
          {canReceive ? <CircleCheck /> : <Info />}
          {note}
        </p>
      </div>
      <div>
        <Toggle
          label="Pause new requests"
          value={paused}
          disabled={!enabled}
          change={(value) => save({ paused: value })}
        />
        <p>Temporarily stop receiving new requests without affecting your active mentees.</p>
      </div>
      <div>
        <label htmlFor="db-capacity">Maximum active mentees</label>
        <div className="db-capacity">
          <select
            id="db-capacity"
            value={capacity}
            onChange={(e) => save({ capacity: Number(e.target.value) })}
          >
            {Array.from({ length: Math.max(20, capacity, active) }, (_, i) => (
              <option key={i} disabled={i + 1 < active} value={i + 1}>
                {i + 1}
              </option>
            ))}
          </select>
          <p>
            You currently have <strong>{active}</strong> active mentees (
            <strong>{Math.max(0, capacity - active)}</strong> slots remaining).
          </p>
        </div>
      </div>
    </section>
  )
}

function RequestActions({ request, decide, full }) {
  if (request.status === 'pending')
    return (
      <>
        <button
          className="db-button"
          disabled={full}
          title={full ? 'Increase your capacity first' : undefined}
          onClick={() => decide(request, 'accepted')}
        >
          <Check />
          Accept
        </button>
        <button className="db-button db-secondary" onClick={() => decide(request, 'declined')}>
          <X />
          Decline
        </button>
      </>
    )
  if (request.status === 'accepted')
    return (
      <button className="db-button db-secondary" onClick={() => decide(request, 'completed')}>
        <CircleCheck />
        Mark complete
      </button>
    )
  return null
}

function MentorRequests({ rows, overview, active, completed, full, decide, open }) {
  const title = active ? 'Active Mentees' : completed ? 'Completed Mentorships' : 'New Mentor Requests'
  return (
    <section className="db-card db-inbox">
      <div className="db-panel-head">
        <div>
          <h2>{title}</h2>
          {!active && !completed && (
            <p className="db-stripe">Review and respond to student requests for mentorship.</p>
          )}
        </div>
        {overview && <More path="/mentor/requests">View all requests</More>}
      </div>
      {!active && !completed && full && (
        <p className="db-empty">Increase your capacity to accept another request.</p>
      )}
      <div className="db-inbox-labels">
        <span>Request (Student)</span>
        <span>Research Topic</span>
        <span>Type</span>
        <span>Status</span>
      </div>
      {!rows.length && <p className="db-empty">There are no {title.toLowerCase()} yet.</p>}
      {rows.map((r) => {
        const TypeIcon = /internship/i.test(r.type)
          ? FlaskConical
          : /collaboration/i.test(r.type)
            ? Leaf
            : Laptop
        return (
          <article className="db-incoming" key={r.id}>
            <div className="db-person">
              <span>
                <UserRound />
              </span>
              <div>
                <strong>{r.student}</strong>
                {r.status === 'pending' && <p>(Anonymous)</p>}
                <small>Demo content</small>
              </div>
            </div>
            <div className="db-topic">{r.topic || r.area}</div>
            <div className="db-type">
              <TypeIcon />
              {r.type}
            </div>
            <Status status={r.status} />
            <div className="db-buttons">
              {active && (
                <a className="db-button" href={'#/messages/' + r.id}>
                  <MessageSquare />
                  Message
                </a>
              )}
              <RequestActions request={r} full={full} decide={decide} />
              <button className="db-button db-secondary" onClick={() => open(r)}>
                <ExternalLink />
                Request Details
              </button>
            </div>
          </article>
        )
      })}
    </section>
  )
}

function MentorProfile({ mentor, mentors, update, go }) {
  return (
    <>
      <Title subtitle="Select a demo mentor to manage their requests and availability.">
        Mentor Profile
      </Title>
      <div className="db-card db-profile">
        <label>
          Mentor account
          <select
            value={mentor.id}
            onChange={(event) => {
              update({ mentorId: event.target.value })
              go('/mentor')
            }}
          >
            {mentors.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
        <h2>{mentor.name}</h2>
        <p>
          {mentor.title} · {mentor.university}
        </p>
        <p>{mentor.bio}</p>
        <More path={'/mentors/' + mentor.id}>View public profile</More>
      </div>
    </>
  )
}

export function MentorDashboard({ db, update, go, toast, section, mentors }) {
  const [selected, setSelected] = useState(null)
  const mentor = mentors.find((m) => m.id === db.mentorId) || mentors[1]
  const requests = db.requests
    .filter((r) => r.mentorId === mentor.id)
    .map((r) => (r.mine && r.status !== 'pending' ? { ...r, student: db.profile.name } : r))
  const incoming = requests.filter((r) => r.status === 'pending')
  const active = requests.filter((r) => r.status === 'accepted')
  const completed = requests.filter((r) => r.status === 'completed')
  const settings = db.availability[mentor.id] || { enabled: true, paused: false, capacity: 10 }
  const remaining = Math.max(0, settings.capacity - active.length)
  const overview = !section || section === 'overview'
  const isActive = section === 'mentees'
  const isCompleted = section === 'completed'
  const rows = isActive ? active : isCompleted ? completed : overview ? incoming.slice(0, 3) : incoming

  useEffect(() => {
    setSelected(null)
  }, [section, mentor.id])

  function saveSettings(changes) {
    update({ availability: { ...db.availability, [mentor.id]: { ...settings, ...changes } } })
  }

  function decide(request, status) {
    if (status === 'accepted' && !remaining) return toast('Please increase your capacity first.')
    update({ requests: db.requests.map((r) => (r.id === request.id ? { ...r, status } : r)) })
    setSelected(null)
    toast(status === 'completed' ? 'Mentorship marked complete.' : 'Request ' + status + '.')
  }

  const availability = <Availability settings={settings} active={active.length} save={saveSettings} />
  const heading = mentorSections.find(([, , url]) => url === '/mentor/' + section)?.[1]
  return (
    <PortalLayout mentor={mentor} pending={incoming.length} section={section} go={go}>
      {section === 'profile' ? (
        <MentorProfile mentor={mentor} mentors={mentors} update={update} go={go} />
      ) : (
        <>
          <Title
            subtitle={
              overview
                ? 'Manage mentorship requests, active mentees, and your availability on ResearchConnect.'
                : mentor.name
            }
          >
            {overview ? 'Mentor Dashboard' : heading}
          </Title>
          {overview && (
            <div className="db-triplet">
              <Stat
                icon={UserRoundPlus}
                label="New requests"
                count={incoming.length}
                path="/mentor/requests"
              />
              <Stat icon={Users} label="Active mentees" count={active.length} path="/mentor/mentees" />
              <Stat
                icon={Layers}
                label="Remaining capacity"
                count={remaining + ' of ' + settings.capacity}
                path="/mentor/availability"
              />
            </div>
          )}
          {section === 'availability' ? (
            availability
          ) : (
            <div className={overview ? 'db-mentor-bottom' : undefined}>
              <MentorRequests
                rows={rows}
                overview={overview}
                active={isActive}
                completed={isCompleted}
                full={!remaining}
                decide={decide}
                open={setSelected}
              />
              {overview && availability}
            </div>
          )}
        </>
      )}
      {selected && (
        <RequestInfo request={selected} close={() => setSelected(null)}>
          <RequestActions request={selected} full={!remaining} decide={decide} />
        </RequestInfo>
      )}
    </PortalLayout>
  )
}
