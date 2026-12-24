import { Picture } from './Picture'
import { useEffect, useRef, useState } from 'react'
import {
  Bell,
  ChevronDown,
  CircleUserRound,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Search,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react'
import './header.css'

const nav = [
  ['', 'Home'],
  ['mentors', 'Find a Mentor'],
  ['areas', 'Research Areas'],
  ['resources', 'Resources'],
]
const roles = [
  ['student', 'Student', GraduationCap],
  ['mentor', 'Mentor', Users],
  ['admin', 'Admin', ShieldCheck],
]

export function Header({ db, update, page, go, mentors }) {
  const { role } = db
  const [menu, setMenu] = useState('')
  const [term, setTerm] = useState('')
  const mast = useRef(null)
  const toggle = (key) => setMenu((m) => (m === key ? '' : key))
  const mentor = mentors.find((m) => m.id === db.mentorId)
  const isStudent = page === 'student'
  const review = role === 'admin'
  const name = review
    ? 'Admin'
    : page === 'messages'
      ? 'My Account'
      : role === 'mentor'
        ? mentor.name
        : db.profile.name
  const avatar = role === 'mentor' ? mentor.photo : './images/student.webp'
  const notifications = db.requests
    .filter((r) => (role === 'mentor' ? r.mentorId === db.mentorId && r.status === 'pending' : r.mine))
    .slice(0, 4)
    .map((r) => ({
      id: role + r.id + r.status,
      title:
        role === 'mentor'
          ? 'Request from ' + r.student
          : mentors.find((m) => m.id === r.mentorId)?.name + ' · ' + r.status,
      body: r.topic || r.area,
      path: '/' + role + '/requests',
    }))
  const unread = notifications.some((n) => !db.readNotifications.includes(n.id))
  useEffect(() => {
    const click = (event) => {
      if (!mast.current?.contains(event.target)) setMenu('')
    }
    const key = (event) => {
      if (event.key === 'Escape') setMenu('')
    }
    document.addEventListener('pointerdown', click)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('pointerdown', click)
      document.removeEventListener('keydown', key)
    }
  }, [])
  const links = nav.map(([to, label]) => (
    <a
      href={'#/' + to}
      key={to}
      aria-current={page === to ? 'page' : undefined}
      onClick={() => setMenu('')}
    >
      {label}
    </a>
  ))
  return (
    <header className={'rc-header' + (page === '' ? ' rc-landing' : '')} ref={mast}>
      <div className="rc-bar">
        <a className="rc-brand" href="#/" aria-label="ResearchConnect home">
          <Picture alt="ResearchConnect — Discover, Develop, Connect" src="./images/brand.webp" />
        </a>
        {isStudent ? (
          <form
            className="rc-global-search"
            onSubmit={(e) => {
              e.preventDefault()
              go('/mentors?q=' + encodeURIComponent(term.trim()))
            }}
          >
            <Search size={22} />
            <input
              aria-label="Search across ResearchConnect"
              placeholder="Search mentors, research areas, resources, workshops…"
              value={term}
              onChange={(e) => {
                setTerm(e.target.value)
                setMenu('search')
              }}
              onFocus={() => {
                if (term) setMenu('search')
              }}
            />
            {menu === 'search' && term.trim() && (
              <div className="rc-pop">
                <a href={'#/mentors?q=' + encodeURIComponent(term.trim())}>
                  Search mentors for “{term}”
                </a>
                <a href={'#/resources?q=' + encodeURIComponent(term.trim())}>
                  Search resources and workshops for “{term}”
                </a>
              </div>
            )}
          </form>
        ) : (
          <nav aria-label="Primary" className="rc-links">
            {links}
          </nav>
        )}
        <div className="rc-actions">
          {!role ? (
            <>
              <a className="rc-login" href="#/login">
                Login
              </a>
              <a className="rc-register" href="#/register">
                Register
              </a>
            </>
          ) : (
            <>
              {!review && (
                <button
                  className="rc-bell"
                  aria-expanded={menu === 'bell'}
                  aria-label="Notifications"
                  onClick={() => {
                    toggle('bell')
                    if (unread)
                      update({
                        readNotifications: [
                          ...new Set([...db.readNotifications, ...notifications.map((n) => n.id)]),
                        ],
                      })
                  }}
                >
                  <Bell />
                  {unread && <i />}
                </button>
              )}
              <button
                className={'rc-user' + (review ? ' rc-admin' : '')}
                onClick={() => toggle('user')}
                aria-expanded={menu === 'user'}
                aria-label={'Account menu · ' + name}
              >
                {review || page === 'messages' ? <CircleUserRound /> : <Picture src={avatar} alt="" />}
                <span>{name}</span>
                <ChevronDown size={19} />
              </button>
            </>
          )}
          <button
            className="rc-hamburger"
            aria-label="Navigation"
            aria-expanded={menu === 'nav'}
            onClick={() => toggle('nav')}
          >
            {menu === 'nav' ? <X /> : <Menu />}
          </button>
        </div>
        {menu === 'nav' && (
          <nav className="rc-pop rc-mobile">
            {links}
            {!role && <a href="#/login">Login</a>}
          </nav>
        )}
        {menu === 'user' && (
          <div className="rc-pop">
            <a href={'#/' + role} onClick={() => setMenu('')}>
              <LayoutDashboard />
              Dashboard
            </a>
            {!review && (
              <a href="#/messages" onClick={() => setMenu('')}>
                <MessageCircle />
                Messages
              </a>
            )}
            <small>Switch demo role</small>
            {roles
              .filter(([r]) => r !== role)
              .map(([r, label, Icon]) => (
                <button
                  key={r}
                  onClick={() => {
                    setMenu('')
                    update({ role: r })
                    go('/' + r)
                  }}
                >
                  <Icon />
                  {label}
                </button>
              ))}
            <button
              onClick={() => {
                setMenu('')
                update({ role: null })
                go('/')
              }}
            >
              <LogOut />
              Log out
            </button>
          </div>
        )}
        {menu === 'bell' && (
          <div className="rc-pop rc-notifications">
            <strong>Notifications</strong>
            {!notifications.length && <p>You’re all caught up.</p>}
            {notifications.map((n) => (
              <a href={'#' + n.path} key={n.id} onClick={() => setMenu('')}>
                <b>{n.title}</b>
                {n.body}
              </a>
            ))}
          </div>
        )}
      </div>
    </header>
  )
}
