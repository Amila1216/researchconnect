import { Picture } from './Picture'
import React, { useEffect, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  ChartNoAxesColumnIncreasing,
  Check,
  ChevronRight,
  CircleCheck,
  CircleX,
  Clock,
  Ellipsis,
  GraduationCap,
  Handshake,
  Info,
  Landmark,
  LayoutGrid,
  Search,
  Settings,
  ShieldCheck,
  ShieldEllipsis,
  Users,
  X,
  ArrowRightLeft,
} from 'lucide-react'
import { Modal } from './Modal'
import './admin.css'

const navigation = [
  ['overview', LayoutGrid, 'Overview'],
  ['students', GraduationCap, 'Students'],
  ['mentors', Users, 'Mentors'],
  ['verification', ShieldCheck, 'Verification Queue'],
  ['universities', Landmark, 'Universities'],
  ['requests', ArrowRightLeft, 'Requests'],
  ['resources', BookOpen, 'Resources'],
  ['reports', ChartNoAxesColumnIncreasing, 'Reports'],
  ['settings', Settings, 'Settings'],
]

const series = [
  {
    title: 'Student Registrations',
    color: '#008e8a',
    values: [
      48, 73, 81, 79, 102, 99, 83, 84, 96, 114, 117, 113, 135, 134, 119, 127, 149, 161, 154, 151, 177,
      184, 170, 178, 200, 207, 194, 198, 214, 215, 225,
    ],
  },
  {
    title: 'Active Mentorships',
    color: '#8bc400',
    values: [
      29, 40, 43, 42, 53, 56, 48, 45, 49, 58, 66, 60, 69, 80, 78, 70, 76, 88, 86, 80, 94, 107, 104, 99,
      110, 109, 127, 132, 127, 131, 152,
    ],
  },
  {
    title: 'Mentor Verifications',
    color: '#54b2a5',
    values: [
      12, 21, 22, 23, 27, 29, 27, 28, 29, 32, 35, 36, 39, 43, 41, 40, 39, 45, 48, 47, 50, 53, 62, 58,
      56, 65, 72, 64, 66, 79, 80,
    ],
  },
]
const periods = ['7 Days', '30 Days', '90 Days', '1 Year']

function timeline(period) {
  const days = [7, 30, 90, 365][period]
  const count = [7, 30, 30, 24][period]
  return Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1)
    const date = new Date(2025, 2, 30 - Math.round((days - 1) * (1 - t)))
    const label = date.toLocaleDateString('en-US', {
      month: 'short',
      [period === 3 ? 'year' : 'day']: period === 3 ? '2-digit' : 'numeric',
    })
    return {
      label,
      values: series.map(({ values }, j) => {
        if (days === 7) return values[values.length - count + i]
        const value = values[Math.round(t * (values.length - 1))]
        if (days === 30 || i === count - 1) return value
        return Math.round(value * (0.93 + 0.25 * Math.sin(i * (period + 1) + j)))
      }),
    }
  })
}

function curve(points) {
  let path = 'M' + points[0].join(' ')
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i]
    const [prevX, prevY] = points[i - 1]
    const [x0, y0] = points[i - 2] || points[0]
    const [x3, y3] = points[i + 1] || points[i]
    path += ` C${prevX + (x - x0) / 6} ${prevY + (y - y0) / 6},${x - (x3 - prevX) / 6} ${y - (y3 - prevY) / 6},${x} ${y}`
  }
  return path
}

function Activity({ initialPeriod = 1 }) {
  const [period, setPeriod] = useState(initialPeriod)
  const [point, setPoint] = useState(null)
  const [hidden, setHidden] = useState([])
  const data = timeline(period)
  const step = [1, 3, 4, 3][period]
  const ratio = (i) => i / (data.length - 1)
  const position = (i) => ratio(i) * 100 + '%'
  const height = (value) => (1 - value / 250) * 150
  const inspect = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const t = (e.clientX - rect.left) / rect.width
    setPoint(Math.round(Math.max(0, Math.min(t, 1)) * (data.length - 1)))
  }
  return (
    <section className="ad-card ad-activity">
      <div className="ad-row">
        <h2>Platform Activity</h2>
        <p>
          Student registrations, mentor verifications, and active mentorships over time (demo data).
        </p>
        <div className="ad-periods" role="group" aria-label="Activity period">
          {periods.map((label, i) => (
            <button
              key={label}
              aria-pressed={period === i}
              onClick={() => {
                setPeriod(i)
                setPoint(null)
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="ad-plot">
        <div className="ad-axes">
          {[0, 50, 100, 150, 200, 250].map((v) => (
            <span key={v} className="ad-y" style={{ bottom: v / 2.5 + '%' }}>
              {v}
            </span>
          ))}
          {data.map(
            ({ label }, i) =>
              (i === data.length - 1 || (i % step === 0 && i < data.length - step / 2 - 1)) && (
                <span key={i} className="ad-x" style={{ left: position(i) }}>
                  {label}
                </span>
              ),
          )}
          <svg viewBox="0 0 1000 150" preserveAspectRatio="none" aria-hidden="true">
            {[0, 50, 100, 150, 200, 250].map((v) => (
              <line key={v} x1="0" y1={height(v)} x2="1000" y2={height(v)} stroke="#e6eeec" />
            ))}
            {series.map(({ title, color }, j) => {
              if (hidden.includes(j)) return null
              const points = data.map(({ values }, i) => [ratio(i) * 1000, height(values[j])])
              const path = curve(points)
              return (
                <g key={title}>
                  <defs>
                    <linearGradient id={'ad-fill-' + j} x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor={color} stopOpacity=".18" />
                      <stop offset="100%" stopColor={color} stopOpacity=".04" />
                    </linearGradient>
                  </defs>
                  <path fill={`url(#ad-fill-${j})`} d={path + ' L1000 150 L0 150 Z'} />
                  <path
                    stroke={color}
                    strokeWidth="3.2"
                    vectorEffect="non-scaling-stroke"
                    fill="none"
                    d={path}
                  />
                </g>
              )
            })}
          </svg>
          {series.map(
            ({ color }, j) =>
              !hidden.includes(j) && (
                <span
                  key={j}
                  className="ad-dot"
                  style={{
                    borderColor: color,
                    left: position(point ?? data.length - 1),
                    bottom: data[point ?? data.length - 1].values[j] / 2.5 + '%',
                  }}
                />
              ),
          )}
          <input
            className="ad-inspector"
            type="range"
            min="0"
            max={data.length - 1}
            value={point ?? data.length - 1}
            aria-label="Inspect platform activity"
            aria-valuetext={
              data[point ?? data.length - 1].label +
              ' ' +
              series
                .map(({ title }, i) => title + ' ' + data[point ?? data.length - 1].values[i])
                .join(', ')
            }
            onChange={(e) => setPoint(Number(e.target.value))}
            onPointerMove={inspect}
            onPointerLeave={() => setPoint(null)}
            onFocus={() => setPoint(data.length - 1)}
            onBlur={() => setPoint(null)}
          />
          {point !== null && (
            <div
              className="ad-tip"
              style={{
                [ratio(point) > 0.5 ? 'right' : 'left']:
                  Math.min(ratio(point), 1 - ratio(point)) * 100 + '%',
              }}
            >
              <b>{data[point].label}</b>
              {series.map(
                ({ title }, i) =>
                  !hidden.includes(i) && (
                    <div key={title}>
                      {title} <b>{data[point].values[i]}</b>
                    </div>
                  ),
              )}
            </div>
          )}
        </div>
        <div className="ad-legend">
          {series.map(({ title, color }, i) => (
            <button
              key={title}
              aria-pressed={!hidden.includes(i)}
              disabled={hidden.length === 2 && !hidden.includes(i)}
              onClick={() =>
                setHidden(hidden.includes(i) ? hidden.filter((j) => j !== i) : [...hidden, i])
              }
            >
              <span style={{ backgroundColor: color }} />
              {title}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

const statusLabels = {
  pending: 'Pending Review',
  declined: 'Declined',
  verified: 'Verified',
  accepted: 'Accepted',
  completed: 'Completed',
  resolved: 'Resolved',
  open: 'Open',
}
const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })
function Badge({ status }) {
  const Icon =
    status === 'declined' ? CircleX : ['pending', 'open'].includes(status) ? Clock : CircleCheck
  return (
    <span className={'ad-badge ad-' + status}>
      <Icon size={17} />
      {statusLabels[status]}
    </span>
  )
}

function Summary({ db, pending }) {
  const verified = db.applications.filter((a) => a.status === 'verified').length
  const metrics = [
    ['Registered Students', 4892, '+12.4%', GraduationCap, 'students'],
    ['Verified Mentors', (db.verifiedBase ?? 631 - verified) + verified, '+8.1%', Users, 'mentors'],
    ['Pending Verification', pending, '−26.7%', ShieldEllipsis, 'verification'],
    ['Active Mentorships', 1428, '+15.9%', Handshake, 'requests'],
  ]
  return (
    <div className="ad-metrics">
      {metrics.map(([title, value, trend, Icon, route]) => (
        <a className="ad-card ad-metric" href={'#/admin/' + route} key={title}>
          <div className="ad-number-icon">
            <Icon />
          </div>
          <div>
            <h3>{title}</h3>
            <strong>{value.toLocaleString('en-US')}</strong>
            <div className="ad-change">
              <b>
                {trend.startsWith('+') ? <ArrowUp size={18} /> : <ArrowDown size={18} />}
                {trend}
              </b>{' '}
              vs. previous 30 days
            </div>
          </div>
        </a>
      ))}
    </div>
  )
}

function Review({ applicant, close, changeStatus }) {
  return (
    <Modal title="Mentor application" close={close}>
      <div className="ad-review">
        <div className="ad-person">
          <Picture src={applicant.photo} alt="" />
          <div>
            <h3>{applicant.name}</h3>
            <p>{applicant.university}</p>
          </div>
        </div>
        <dl>
          <dt>Research areas</dt>
          <dd>{applicant.tags.join(' · ')}</dd>
          <dt>Submitted</dt>
          <dd>{formatDate(applicant.date)}</dd>
          <dt>Status</dt>
          <dd>
            <Badge status={applicant.status} />
          </dd>
        </dl>
        <p className="ad-note">This demo decision updates the verification queue on this device.</p>
        <div className="ad-actions">
          {applicant.status !== 'declined' && (
            <button className="ad-button ad-reject" onClick={() => changeStatus('declined')}>
              <X size={18} />
              Decline
            </button>
          )}
          {applicant.status !== 'pending' && (
            <button className="ad-button ad-outline" onClick={() => changeStatus('pending')}>
              Reopen
            </button>
          )}
          {applicant.status !== 'verified' && (
            <button className="ad-button" onClick={() => changeStatus('verified')}>
              <Check size={18} />
              Verify mentor
            </button>
          )}
        </div>
      </div>
    </Modal>
  )
}

function Verification({ db, update, toast, preview }) {
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [applicant, setApplicant] = useState(null)
  const [menu, setMenu] = useState(null)
  const filtered = db.applications.filter(
    (a) =>
      (filter === 'all' || filter === a.status) &&
      [a.name, a.university, ...a.tags].join(' ').toLowerCase().includes(search.trim().toLowerCase()),
  )
  const rows = preview ? db.applications.slice(0, 4) : filtered
  const changeStatus = (status) => {
    const verifiedBase =
      db.verifiedBase ?? 631 - db.applications.filter((a) => a.status === 'verified').length
    update({
      verifiedBase,
      applications: db.applications.map((a) => (a.id === applicant.id ? { ...a, status } : a)),
    })
    toast(
      status === 'verified'
        ? 'Mentor verified'
        : status === 'declined'
          ? 'Application declined'
          : 'Application reopened',
    )
    setApplicant(null)
  }
  useEffect(() => {
    if (!menu) return
    const dismiss = (e) => {
      if (!e.target.closest('.ad-options')) setMenu(null)
    }
    const escape = (e) => {
      if (e.key === 'Escape') setMenu(null)
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [menu])
  return (
    <section className="ad-card ad-queue">
      <div className="ad-row">
        <h2>Mentor Verification Queue</h2>
        <p>Review and verify new mentor applications (demo data).</p>
        {preview && (
          <a className="ad-link" href="#/admin/verification">
            View All Applications <ChevronRight size={21} />
          </a>
        )}
      </div>
      {!preview && (
        <div className="ad-tools">
          <label>
            <Search size={20} />
            <input
              type="search"
              aria-label="Search applications"
              placeholder="Search name, university or research area"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <select
            aria-label="Filter by application status"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending review</option>
            <option value="verified">Verified</option>
            <option value="declined">Declined</option>
          </select>
        </div>
      )}
      <table className="ad-table">
        <thead>
          <tr>
            {[
              'Applicant (Demo)',
              'University',
              'Research Area(s)',
              'Submitted',
              'Status',
              'Action',
            ].map((t) => (
              <th key={t}>{t}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((a) => (
            <tr key={a.id}>
              <td>
                <div className="ad-person">
                  <Picture src={a.photo} alt="" />
                  <div>
                    <strong>{a.name}</strong> <span>(Demo)</span>
                    <small>Mentor Applicant</small>
                  </div>
                </div>
              </td>
              <td>{a.university}</td>
              <td>
                <div className="ad-tags">
                  {a.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </td>
              <td className="ad-date">{formatDate(a.date)}</td>
              <td>
                <Badge status={a.status} />
              </td>
              <td>
                <div className="ad-actions">
                  <button
                    className={'ad-button' + (a.status === 'pending' ? '' : ' ad-outline')}
                    onClick={() => setApplicant(a)}
                  >
                    {a.status === 'pending' ? 'Review' : 'View'}
                  </button>
                  <div className="ad-options">
                    <button
                      className="ad-icon"
                      aria-label={'More options for ' + a.name}
                      aria-expanded={menu === a.id}
                      onClick={() => setMenu(menu === a.id ? null : a.id)}
                    >
                      <Ellipsis size={21} />
                    </button>
                    {menu === a.id && (
                      <div className="ad-popover">
                        <button
                          onClick={() => {
                            setApplicant(a)
                            setMenu(null)
                          }}
                        >
                          Review decision
                        </button>
                        <a href="#/admin/universities">View universities</a>
                      </div>
                    )}
                  </div>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p className="ad-empty">No applications match this search.</p>}
      {applicant && (
        <Review applicant={applicant} changeStatus={changeStatus} close={() => setApplicant(null)} />
      )}
    </section>
  )
}

function Directory({ section, mentors, db, update, toast }) {
  const [search, setSearch] = useState('')
  const [reportFilter, setReportFilter] = useState('all')
  const verified = db.applications.filter((a) => a.status === 'verified')
  const people = [...mentors, ...verified]
  const students = [...new Set(db.requests.map((r) => (r.mine ? db.profile.name : r.student)))]
  const universities = [
    ...new Set([...people, ...db.applications, db.profile].map((p) => p.university).filter(Boolean)),
  ].sort()
  const resolve = (report) => {
    const status = report.status === 'open' ? 'resolved' : 'open'
    update({ reports: db.reports.map((r) => (r.id === report.id ? { ...r, status } : r)) })
    toast(status === 'resolved' ? 'Report resolved' : 'Report reopened')
  }
  const records = {
    students: students.map((name) => {
      const requests = db.requests.filter((r) => (r.mine ? db.profile.name : r.student) === name)
      return [
        name,
        name === db.profile.name ? db.profile.university : 'Anonymous student',
        requests.length + ' requests',
        requests.filter((r) => r.status === 'accepted').length + ' active',
      ]
    }),
    mentors: people.map((p) => [
      p.name,
      p.university,
      p.tags.join(' · '),
      mentors.includes(p) ? (
        <a className="ad-link" href={'#/mentors/' + p.id}>
          View Profile <ChevronRight size={16} />
        </a>
      ) : (
        <Badge status="verified" />
      ),
    ]),
    universities: universities.map((name) => [
      name,
      people.filter((p) => p.university === name).length + ' mentors',
      db.applications.filter((a) => a.university === name && a.status === 'pending').length +
        ' pending applications',
    ]),
    requests: db.requests.map((r) => [
      r.mine ? db.profile.name : r.student,
      r.topic || r.question,
      mentors.find((m) => m.id === r.mentorId)?.name,
      <Badge status={r.status} />,
    ]),
    reports: db.reports
      .filter((r) => reportFilter === 'all' || r.status === reportFilter)
      .map((r) => [
        'Conversation ' + r.requestId,
        r.reason,
        formatDate(r.date),
        <div className="ad-actions">
          <Badge status={r.status} />
          <button className="ad-button ad-outline" onClick={() => resolve(r)}>
            {r.status === 'open' ? 'Resolve' : 'Reopen'}
          </button>
        </div>,
      ]),
  }
  const rows = (records[section] || []).filter((row) =>
    row
      .filter((v) => typeof v === 'string')
      .join(' ')
      .toLowerCase()
      .includes(search.toLowerCase().trim()),
  )
  const headings = {
    students: ['Student', 'University', 'Requests', 'Mentorships'],
    mentors: ['Mentor', 'University', 'Research areas', 'Profile or status'],
    universities: ['University', 'Verified mentors', 'Verification queue'],
    requests: ['Student', 'Research topic', 'Mentor', 'Status'],
    reports: ['Conversation', 'Reason', 'Reported on', 'Action'],
  }
  return (
    <section className="ad-card ad-directory">
      <div className="ad-row">
        <h2>{navigation.find(([slug]) => slug === section)?.[2]}</h2>
        <p>Sample records from this browser.</p>
      </div>
      <div className="ad-tools">
        <label>
          <Search size={20} />
          <input
            type="search"
            aria-label={'Search ' + section}
            placeholder={'Search ' + section}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        {section === 'reports' && (
          <select
            aria-label="Filter reports"
            value={reportFilter}
            onChange={(e) => setReportFilter(e.target.value)}
          >
            <option value="all">All statuses</option>
            <option value="open">Open</option>
            <option value="resolved">Resolved</option>
          </select>
        )}
      </div>
      <table className="ad-table">
        <thead>
          <tr>
            {headings[section].map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((item, j) => (
                <td key={j} data-label={headings[section][j]}>
                  {item}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && (
        <p className="ad-empty">
          {section === 'reports' && !db.reports.length
            ? 'No conversations have been reported.'
            : 'No matching records.'}
        </p>
      )}
    </section>
  )
}

function Preferences({ db, update, toast }) {
  return (
    <section className="ad-card ad-directory">
      <h2>Dashboard settings</h2>
      <form
        className="ad-settings"
        onSubmit={(e) => {
          e.preventDefault()
          const data = new FormData(e.currentTarget)
          update({ adminPeriod: Number(data.get('period')), adminCompact: data.has('compact') })
          toast('Dashboard settings saved')
        }}
      >
        <label>
          Default activity period
          <select name="period" defaultValue={db.adminPeriod ?? 1}>
            {periods.map((p, i) => (
              <option key={p} value={i}>
                {p}
              </option>
            ))}
          </select>
        </label>
        <label>
          <input type="checkbox" name="compact" defaultChecked={db.adminCompact} /> Compact tables
        </label>
        <button className="ad-button">Save changes</button>
      </form>
    </section>
  )
}

export function Admin(props) {
  const { db, section } = props
  const pending = db.applications.filter((a) => a.status === 'pending').length
  const active = navigation.some(([slug]) => slug === section) ? section : 'overview'
  useEffect(() => {
    const current = document.querySelector('.ad-sidebar nav a[aria-current]')
    if (current && current.parentNode.scrollWidth > current.parentNode.clientWidth) {
      current.parentNode.scrollLeft = current.offsetLeft - 26
    }
  }, [active])
  return (
    <main className={'ad-root' + (db.adminCompact ? ' ad-compact' : '')}>
      <aside className="ad-sidebar">
        <div className="ad-brand">
          <div>
            <ShieldCheck size={42} />
          </div>
          <div>
            <h3>Admin Panel</h3>
            <small>ResearchConnect</small>
          </div>
        </div>
        <nav aria-label="Admin panel">
          {navigation.map(([path, Icon, label]) => (
            <a
              key={path}
              aria-current={path === active ? 'page' : undefined}
              href={
                path === 'resources'
                  ? '#/resources'
                  : path === 'overview'
                    ? '#/admin'
                    : '#/admin/' + path
              }
            >
              <Icon />
              <span>{label}</span>
              {path === 'verification' && <b>{pending}</b>}
            </a>
          ))}
        </nav>
      </aside>
      <div className="ad-content">
        <div className="ad-row ad-title">
          <h1>Admin Dashboard</h1>
          <p>Platform management, verification, and usage insights for ResearchConnect.</p>
          <span>
            <Info size={21} />
            Demo data
          </span>
        </div>
        {active === 'overview' ? (
          <>
            <Summary db={db} pending={pending} />
            <Activity initialPeriod={db.adminPeriod} />
            <Verification key="preview" {...props} preview />
          </>
        ) : active === 'verification' ? (
          <Verification key="queue" {...props} />
        ) : active === 'settings' ? (
          <Preferences {...props} />
        ) : active === 'resources' ? (
          <section className="ad-card ad-directory">
            <a href="#/resources" className="ad-link">
              Open the learning hub <ChevronRight />
            </a>
          </section>
        ) : (
          <Directory key={active} {...props} />
        )}
      </div>
    </main>
  )
}
