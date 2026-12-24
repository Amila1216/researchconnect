import { Picture } from './Picture'
import React, { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  Ban,
  Check,
  CheckCheck,
  CircleCheck,
  CircleX,
  Clock,
  Download,
  FileText,
  Flag,
  Info,
  LockKeyhole,
  MessageCircle,
  Paperclip,
  RotateCcw,
  Search,
  Send,
  X,
} from 'lucide-react'
import { saveFile, downloadFile } from './files'
import { Modal } from './Modal'
import './messages.css'

const example = `Methods example | Urban green spaces
Research question
How do residents' perceptions of park accessibility relate to their frequency of use?

Quantitative component
Survey adult residents about weekly park visits, travel time and accessibility. Compare visit frequency across travel-time groups.

Qualitative component
Invite volunteers with a range of visit frequencies to describe barriers and motivations. Ask about footpaths, shade, safety and transport.

Integration
Compare the interview themes with the survey patterns. Consider both supporting and contradictory accounts. Avoid causal claims from a cross-sectional survey.

Ethics
Seek university review before fieldwork and obtain consent. Avoid recording names, home addresses or precise locations in your analysis file.

Illustrative teaching example. No actual participants or study results are described.`
const sampleFile = {
  name: 'Methods_Example_UrbanGreenSpaces.txt',
  size: new Blob([example]).size,
  key: 'sample-methods',
}
const studentPhoto = './images/student.webp'
const timeLabel = (date) =>
  new Date(date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
const dateLabel = (date) => {
  const now = new Date()
  const value = new Date(date)
  if (now.toDateString() === value.toDateString()) return 'Today'
  now.setDate(now.getDate() - 1)
  return now.toDateString() === value.toDateString()
    ? 'Yesterday'
    : value.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function exampleMessages(id) {
  const message = (sender, text, hour, minute, daysAgo = 0, files = []) => {
    const date = new Date()
    const earlier = date.getHours() < 10 || (date.getHours() === 10 && date.getMinutes() < 24)
    date.setDate(date.getDate() - daysAgo - Number(earlier))
    date.setHours(hour, minute, 0, 0)
    return { sender, text, files, date: date.toISOString() }
  }
  if (id === 's1')
    return [
      message(
        'student',
        'Hi Dr. Rathnayake, could you please share advice on selecting appropriate research methods for my study on urban green spaces? I’m trying to decide between a mixed-methods approach and a qualitative design.',
        9,
        41,
      ),
      message(
        'mentor',
        'A mixed-methods design would show measurable trends and give context through residents’ experiences. I’ve attached an example of how to combine surveys and interviews.',
        10,
        12,
      ),
      message('mentor', '', 10, 13, 0, [sampleFile]),
      message(
        'student',
        'Thanks! The methods example is very helpful. I’ll review it and share a brief plan for your feedback.',
        10,
        24,
      ),
    ]
  if (id === 's2')
    return [
      message('mentor', 'Have you chosen a crop and a camera setup for your pilot study?', 14, 2, 1),
      message(
        'student',
        'Would it be possible to discuss sample size for the first set of images?',
        16,
        5,
        1,
      ),
    ]
  if (id === 's3')
    return [
      message(
        'student',
        'I revised the plan for observing plant stress. Could you check the sampling schedule?',
        10,
        11,
        2,
      ),
      message('mentor', 'Great, I’ll review and get back to you.', 11, 32, 2),
    ]
  return []
}

function getThread(request, db, mentors, role, seeds) {
  const mentor = mentors.find((m) => m.id === request.mentorId)
  const partner =
    role === 'mentor'
      ? {
          name: request.mine && request.status !== 'pending' ? db.profile.name : request.student,
          photo: request.status === 'pending' ? './images/symbol.webp' : studentPhoto,
          area: request.topic || request.area,
          label: 'Student',
        }
      : { ...mentor, label: 'Research Mentor' }
  const chat = db.chats[request.id] || { messages: seeds[request.id] ?? [], closedBy: null }
  const accepted = request.status === 'accepted'
  // A block applies to both people across all their mentorship requests.
  const pairId = request.mentorId + ':' + (request.mine ? 'mine' : request.student)
  const blockedBy = db.blockedPairs?.[pairId] ?? []
  const blocked = blockedBy.length > 0
  const closed = Boolean(chat.closedBy) || request.status === 'completed'
  const state = blocked
    ? 'Conversation blocked'
    : closed
      ? 'Conversation closed'
      : accepted
        ? 'Mentorship Accepted'
        : 'Request Pending'
  const last = chat.messages.at(-1)
  const summary = last?.text || last?.files?.[0]?.name || request.topic || request.question
  return {
    request,
    partner,
    mentor,
    chat,
    state,
    accepted,
    blocked,
    blockedBy,
    pairId,
    closed,
    last,
    summary,
    active: accepted && !closed && !blocked,
  }
}

function Avatar({ person, online }) {
  return (
    <span className="msg-avatar">
      <Picture src={person.photo} alt="" />
      {online && <i />}
    </span>
  )
}

function Inbox({ threads, current, choose }) {
  const [search, setSearch] = useState('')
  const [acceptedOnly, setAcceptedOnly] = useState(false)
  const visible = threads.filter(({ partner, request }) =>
    [partner.name, partner.area, request.topic]
      .join(' ')
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  )
  const accepted = visible.filter((t) => t.active)
  const results = acceptedOnly ? accepted : visible
  return (
    <aside className="msg-card msg-inbox">
      <h2>Messages</h2>
      <label className="msg-search">
        <Search size={24} />
        <input
          value={search}
          type="search"
          aria-label="Search conversations"
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search conversations"
        />
      </label>
      <div className="msg-tabs" role="group" aria-label="Conversation filter">
        <button aria-pressed={!acceptedOnly} onClick={() => setAcceptedOnly(false)}>
          All Conversations ({visible.length})
        </button>
        <button aria-pressed={acceptedOnly} onClick={() => setAcceptedOnly(true)}>
          Accepted Only ({accepted.length})
        </button>
      </div>
      <div className="msg-list">
        {results.map((thread) => {
          const { partner, request, active, state, last, summary } = thread
          const label = dateLabel(last?.date || request.date)
          const Icon = active ? Check : thread.blocked ? Ban : thread.closed ? CircleX : Clock
          return (
            <button
              key={request.id}
              className="msg-contact"
              onClick={() => choose(request.id)}
              aria-current={current === request.id ? 'true' : undefined}
            >
              <Avatar person={partner} online={active} />
              <div className="msg-meta">
                <div className="msg-row">
                  <h3>{partner.name}</h3>
                  <time>{label === 'Today' ? timeLabel(last?.date || request.date) : label}</time>
                </div>
                <p>{summary}</p>
                <span className={'msg-status' + (active ? ' msg-ok' : '')}>
                  <Icon size={17} />
                  {state}
                </span>
              </div>
            </button>
          )
        })}
        {!results.length && (
          <div className="msg-empty">
            {threads.length
              ? 'No conversations match your search.'
              : 'Your conversations will appear here after a guidance request.'}
          </div>
        )}
      </div>
    </aside>
  )
}

function Attachment({ file, toast }) {
  const suffix = file.name.includes('.') ? file.name.split('.').at(-1).toUpperCase() : 'File'
  const size =
    file.size >= 1048576
      ? (file.size / 1048576).toFixed(1) + ' MB'
      : file.size >= 1024
        ? (file.size / 1024).toFixed(1) + ' KB'
        : file.size + ' B'
  const download = async () => {
    if (file.key !== sampleFile.key) {
      try {
        await downloadFile(file)
      } catch (error) {
        toast(error.message || 'Cannot open this attachment.')
      }
      return
    }
    const link = document.createElement('a')
    link.download = file.name
    link.href = URL.createObjectURL(new Blob([example], { type: 'text/plain;charset=utf-8' }))
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 30000)
  }
  return (
    <button className="msg-attachment" aria-label={'Download ' + file.name} onClick={download}>
      <FileText size={37} />
      <span>
        <b>{file.name}</b>
        <small>
          {suffix} • {size}
        </small>
      </span>
      <Download size={23} />
    </button>
  )
}

function Composer({ send, toast }) {
  const [text, setText] = useState('')
  const [files, setFiles] = useState([])
  const [saving, setSaving] = useState(false)
  const input = useRef(null)
  const field = useRef(null)
  const selectFiles = (e) => {
    const pending = [...files, ...Array.from(e.target.files)]
    e.target.value = ''
    if (pending.length > 3) return toast('Attach up to three files per message.')
    if (pending.some((f) => f.size > 10 * 1024 * 1024))
      return toast('Each file must be 10 MB or smaller.')
    if (pending.some((f) => !/\.(pdf|docx?|pptx?|xlsx?|csv|txt|jpe?g|png|webp|zip)$/i.test(f.name)))
      return toast('Choose a document, spreadsheet, image, or ZIP file.')
    setFiles(pending)
  }
  const submit = async (e) => {
    e.preventDefault()
    if (saving || (!text.trim() && !files.length)) return
    setSaving(true)
    try {
      const attachments = await Promise.all(files.map(saveFile))
      send(text.trim(), attachments)
      setText('')
      setFiles([])
      requestAnimationFrame(() => field.current?.focus())
    } catch {
      toast('Could not save this file on your device. Try a smaller attachment.')
    } finally {
      setSaving(false)
    }
  }
  return (
    <form className="msg-composer" onSubmit={submit}>
      {files.length > 0 && (
        <div className="msg-picked">
          {files.map((f, i) => (
            <button
              type="button"
              key={i}
              aria-label={'Remove ' + f.name}
              onClick={() => setFiles(files.filter((_, j) => j !== i))}
            >
              <span>{f.name}</span>
              <X size={16} />
            </button>
          ))}
        </div>
      )}
      <div className="msg-row">
        <input
          type="file"
          hidden
          multiple
          ref={input}
          accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.csv,.txt,.jpg,.jpeg,.webp,.png,.zip"
          onChange={selectFiles}
        />
        <button
          className="msg-clip"
          aria-label="Attach files"
          title="Up to 3 files, 10 MB each"
          type="button"
          disabled={saving}
          onClick={() => input.current.click()}
        >
          <Paperclip size={27} />
        </button>
        <input
          aria-label="Message"
          disabled={saving}
          ref={field}
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={4000}
          placeholder="Type a message..."
        />
        <button
          aria-label="Send message"
          className="msg-send"
          disabled={saving || (!text.trim() && !files.length)}
        >
          <Send size={24} />
        </button>
      </div>
    </form>
  )
}

function Thread({ thread, role, toast, back, send, toggleDetails, detailsOpen }) {
  const { chat, partner, mentor, state, active } = thread
  const me = role === 'mentor' ? mentor : { photo: studentPhoto }
  const log = useRef(null)
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [chat.messages.length, thread.request.id])
  return (
    <section className="msg-card msg-thread">
      <div className="msg-row msg-conversation-head">
        <button className="msg-back" onClick={back} aria-label="Back to conversations">
          <ArrowLeft />
        </button>
        <Avatar person={partner} online={active} />
        <div className="msg-meta">
          <h3>{partner.name}</h3>
          <p>
            {partner.area} <span>•</span> {partner.label}
          </p>
        </div>
        <button
          className="msg-info"
          aria-label="Toggle conversation details"
          aria-expanded={detailsOpen}
          onClick={toggleDetails}
        >
          <Info size={27} />
        </button>
      </div>
      <div className="msg-log" role="log" aria-label="Message history" ref={log}>
        {chat.messages.length === 0 && (
          <div className="msg-empty">
            {active ? <MessageCircle size={36} /> : <LockKeyhole size={36} />}
            <h3>{active ? 'Start a conversation' : state}</h3>
            <p>{thread.request.topic || thread.request.question}</p>
          </div>
        )}
        {chat.messages.map(({ sender, date, files, text }, i) => {
          const own = sender === role
          const label = dateLabel(date)
          return (
            <React.Fragment key={i}>
              {(!i || label !== dateLabel(chat.messages[i - 1].date)) && (
                <div className="msg-date">{label}</div>
              )}
              <div className={'msg-message' + (own ? ' msg-own' : '')}>
                <Avatar person={own ? me : partner} />
                <div className="msg-payload">
                  {text && (
                    <div className="msg-bubble">
                      <p>{text}</p>
                      <time dateTime={date}>
                        {timeLabel(date)}
                        {own && <CheckCheck aria-label="Sent" size={19} />}
                      </time>
                    </div>
                  )}
                  {files.map((file) => (
                    <Attachment key={file.key} file={file} toast={toast} />
                  ))}
                </div>
              </div>
            </React.Fragment>
          )
        })}
      </div>
      {active ? (
        <Composer send={send} toast={toast} />
      ) : (
        <p className="msg-locked">
          <LockKeyhole size={19} />
          {thread.blocked || thread.closed
            ? state
            : 'Chat unlocks when the mentor accepts this request.'}
        </p>
      )}
    </section>
  )
}

function Details({ thread, role, action, hide }) {
  const { partner, active, blocked, blockedBy, closed, request } = thread
  const ownBlock = blockedBy.includes(role)
  const actions = []
  if (active)
    actions.push([
      'close',
      CircleX,
      'Close Conversation',
      'End this conversation when your mentorship is complete.',
    ])
  if (closed && !blocked && request.status === 'accepted')
    actions.push(['reopen', RotateCcw, 'Reopen Conversation', 'Continue this discussion.'])
  actions.push(['report', Flag, 'Report Conversation', 'Report inappropriate content or behavior.'])
  actions.push(
    ownBlock
      ? ['unblock', RotateCcw, 'Unblock User', 'Allow messages from this user again.']
      : ['block', Ban, 'Block User', 'Stop receiving messages from this user.'],
  )
  return (
    <aside className="msg-card msg-details">
      <div className="msg-row">
        <h2>Conversation Details</h2>
        <button aria-label="Hide details" onClick={hide}>
          <X />
        </button>
      </div>
      <div className="msg-row msg-details-person">
        <Avatar person={partner} />
        <div>
          <h3>{partner.name}</h3>
          <p>{partner.area}</p>
          <span>{partner.label}</span>
        </div>
      </div>
      <div className={'msg-permission' + (active ? ' msg-ok' : '')}>
        {active ? <CircleCheck size={37} /> : <LockKeyhole size={32} />}
        <div>
          <h3>{thread.state}</h3>
          <p>
            {active
              ? 'You can exchange private messages, share research materials, and discuss your research.'
              : blocked
                ? 'Messages are disabled while this user is blocked.'
                : closed
                  ? 'This conversation is read-only.'
                  : 'Wait for mentor approval to start chatting.'}
          </p>
        </div>
      </div>
      <div className="msg-actions">
        {actions.map(([key, Icon, title, description]) => (
          <button key={key} onClick={() => action(key)}>
            <Icon size={25} />
            <span>
              <strong>{title}</strong>
              {description}
            </span>
          </button>
        ))}
      </div>
      <div className="msg-note">
        <Info size={21} />
        <div>
          <strong>No direct chat for unaccepted requests</strong>
          <p>Messaging is only available after a mentorship request is accepted.</p>
        </div>
      </div>
    </aside>
  )
}

function ActionDialog({ action, cancel, confirm, partner }) {
  const [reason, setReason] = useState('')
  const actions = {
    close: [
      'Close conversation',
      'The message history will stay available. You can reopen this conversation later.',
    ],
    reopen: ['Reopen conversation', 'Both participants will be able to send messages again.'],
    block: ['Block user', 'This will disable messaging across all conversations with this user.'],
    unblock: ['Unblock user', 'This will remove your block on this conversation.'],
    report: ['Report conversation', 'A report will appear in the local demo admin panel.'],
  }
  const [label, description] = actions[action]
  return (
    <Modal title={label} close={cancel}>
      <form
        className="msg-dialog"
        onSubmit={(e) => {
          e.preventDefault()
          confirm(reason.trim())
        }}
      >
        <h3>{partner.name}</h3>
        <p>{description}</p>
        {action === 'report' && (
          <label>
            Reason for reporting
            <textarea
              required
              maxLength={500}
              value={reason}
              placeholder="Describe what happened"
              onChange={(e) => setReason(e.target.value)}
            />
          </label>
        )}
        <div className="msg-row">
          <button type="button" onClick={cancel}>
            Cancel
          </button>
          <button disabled={action === 'report' && !reason.trim()}>{label}</button>
        </div>
      </form>
    </Modal>
  )
}

export function Messages({ db, update, go, toast, section, mentors }) {
  const role = db.role === 'mentor' ? 'mentor' : 'student'
  const [details, setDetails] = useState(() => window.matchMedia('(min-width: 1141px)').matches)
  const [action, setAction] = useState('')
  const [seeds] = useState(() =>
    Object.fromEntries(['s1', 's2', 's3'].map((id) => [id, exampleMessages(id)])),
  )
  const threads = db.requests
    .filter((r) => (role === 'mentor' ? r.mentorId === db.mentorId : r.mine) && r.status !== 'declined')
    .map((r) => getThread(r, db, mentors, role, seeds))
    .sort(
      (a, b) =>
        Number(b.active) - Number(a.active) ||
        new Date(b.last?.date || b.request.date) - new Date(a.last?.date || a.request.date),
    )
  const selected = threads.find((t) => t.request.id === section)
  const thread = selected || threads[0]
  const choose = (id) => {
    if (!window.matchMedia('(min-width: 1141px)').matches) setDetails(false)
    go('/messages/' + id)
  }
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1141px)')
    const change = (e) => setDetails(e.matches)
    desktop.addEventListener('change', change)
    return () => desktop.removeEventListener('change', change)
  }, [])
  useEffect(() => {
    setAction('')
    if (!window.matchMedia('(min-width: 1141px)').matches) setDetails(false)
  }, [section])
  const save = (changes) =>
    update((prev) => ({
      chats: { ...prev.chats, [thread.request.id]: { ...thread.chat, ...changes } },
    }))
  const send = (text, files) => {
    if (!thread.active) return
    save({
      messages: [
        ...thread.chat.messages,
        { text, files, sender: role, date: new Date().toISOString() },
      ],
    })
  }
  const confirm = (reason) => {
    const blocks = thread.blockedBy
    if (action === 'report') {
      const report = {
        id: crypto.randomUUID(),
        requestId: thread.request.id,
        role,
        reason,
        date: new Date().toISOString(),
        status: 'open',
      }
      update({ reports: [report, ...db.reports] })
      toast('Report added to the demo admin panel.')
    } else {
      if (action === 'close' || action === 'reopen')
        save({ closedBy: action === 'close' ? role : null })
      if (action === 'block' || action === 'unblock') {
        const blockedBy = action === 'block' ? [...blocks, role] : blocks.filter((r) => r !== role)
        update({ blockedPairs: { ...db.blockedPairs, [thread.pairId]: blockedBy } })
      }
      if (!selected) go('/messages/' + thread.request.id)
      toast(
        {
          close: 'Conversation closed',
          reopen: 'Conversation reopened',
          block: 'User blocked',
          unblock: 'User unblocked',
        }[action],
      )
    }
    setAction('')
  }
  return (
    <main className="msg-root">
      <header className="msg-heading">
        <h1>Private Messaging</h1>
        <p>
          Communicate with your research {role === 'student' ? 'mentors' : 'mentees'} on
          ResearchConnect.
        </p>
      </header>
      <div
        className={
          'msg-layout' + (selected ? ' msg-selected' : '') + (details && thread ? ' msg-show' : '')
        }
      >
        <Inbox threads={threads} current={thread?.request.id} choose={choose} />
        {thread ? (
          <>
            <Thread
              key={thread.request.id}
              thread={thread}
              role={role}
              send={send}
              toast={toast}
              detailsOpen={details}
              toggleDetails={() => setDetails(!details)}
              back={() => {
                setDetails(false)
                go('/messages')
              }}
            />
            {details && (
              <Details thread={thread} role={role} action={setAction} hide={() => setDetails(false)} />
            )}
            {action && (
              <ActionDialog
                action={action}
                partner={thread.partner}
                cancel={() => setAction('')}
                confirm={confirm}
              />
            )}
          </>
        ) : (
          <div className="msg-card msg-empty">
            <MessageCircle size={38} />
            <h2>No conversations yet</h2>
            <a href={role === 'student' ? '#/mentors' : '#/mentor/requests'}>
              {role === 'student' ? 'Find a mentor' : 'View requests'}
            </a>
          </div>
        )}
      </div>
    </main>
  )
}
