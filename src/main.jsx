import React, { useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { X } from 'lucide-react'
import './base.css'
import { readState, listMentors, storageKey } from './data'
import { Header } from './Header'
import { Home } from './Home'
import { Auth } from './Auth'
import { Resources } from './Resources'
import { Discovery, ResearchAreas, MentorProfile } from './Discovery'
import { StudentDashboard, MentorDashboard } from './Dashboards'
import { Admin } from './Admin'
import { Messages } from './Messages'

const routes = {
  '': [Home, 'Home'],
  mentors: [Discovery, 'Find a Mentor'],
  areas: [ResearchAreas, 'Research Areas'],
  resources: [Resources, 'Resources'],
  login: [Auth, 'Login'],
  register: [Auth, 'Register'],
  student: [StudentDashboard, 'Student Dashboard'],
  mentor: [MentorDashboard, 'Mentor Dashboard'],
  admin: [Admin, 'Admin Dashboard'],
  messages: [Messages, 'Private Messaging'],
}
function go(path) {
  if (location.hash === '#' + path) window.scrollTo(0, 0)
  else location.hash = path
}

// Direct links to a portal select the corresponding local demo role.
function selectPortal(state) {
  const target = location.hash.slice(1).split(/[/?]/).filter(Boolean)[0]
  if (['mentor', 'student', 'admin'].includes(target)) return { ...state, role: target }
  if (target === 'messages' && state.role !== 'mentor') return { ...state, role: 'student' }
  return state
}

function App() {
  const [hash, setHash] = useState(location.hash)
  const [state, setState] = useState(() => selectPortal(readState()))
  const [notice, setNotice] = useState('')
  const timer = useRef()
  const toast = useCallback((message) => {
    clearTimeout(timer.current)
    setNotice(message)
    timer.current = setTimeout(() => setNotice(''), 4500)
  }, [])
  const update = useCallback(
    (patch) =>
      setState((prev) => ({
        ...prev,
        ...(typeof patch === 'function' ? patch(prev) : patch),
      })),
    [],
  )
  const [path, search] = hash.slice(1).split('?')
  const [page = '', id] = path.split('/').filter(Boolean)
  const query = new URLSearchParams(search)
  const [Page, title] =
    page === 'mentors' && id
      ? [MentorProfile, 'Mentor Profile']
      : Object.hasOwn(routes, page)
        ? routes[page]
        : [Missing, 'Page Not Found']
  const db = state
  useEffect(() => {
    const change = () => {
      setState(selectPortal)
      setHash(location.hash)
    }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  useEffect(() => {
    document.title = title + ' | ResearchConnect'
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [path, title])
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state))
    } catch {
      toast('Browser storage is unavailable. Changes will only last until you refresh.')
    }
  }, [state, toast])
  const props = {
    db,
    update,
    go,
    toast,
    query,
    page,
    id,
    section: id || 'overview',
    mentors: listMentors(db),
  }
  return (
    <>
      <Header key={'header:' + hash} {...props} />
      <Page key={page === 'messages' ? page : path} {...props} />
      {notice && (
        <div className="rc-toast" role="status">
          {notice}
          <button aria-label="Dismiss" onClick={() => setNotice('')}>
            <X size={19} />
          </button>
        </div>
      )}
    </>
  )
}

function Missing() {
  return (
    <main className="rc-missing">
      <h1>Page not found</h1>
      <a className="btn" href="#/">
        Return home
      </a>
    </main>
  )
}
createRoot(document.getElementById('root')).render(<App />)
