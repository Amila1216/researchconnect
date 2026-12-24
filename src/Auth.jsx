import { Picture } from './Picture'
import { useEffect, useState } from 'react'
import {
  ArrowRight,
  ChartNoAxesCombined,
  ChevronDown,
  Eye,
  EyeOff,
  FlaskConical,
  Globe,
  GraduationCap,
  Info,
  Landmark,
  LockKeyhole,
  Mail,
  RotateCcw,
  ShieldCheck,
  UserRound,
  Users,
} from 'lucide-react'
import { Modal } from './Modal'
import { initialState, universities } from './data'
import { clearFiles } from './files'
import './auth.css'

const roles = [
  ['student', 'Student', GraduationCap],
  ['researcher', 'Researcher', FlaskConical],
  ['mentor', 'Academic Mentor', UserRound],
]
const countries = [
  'Sri Lanka',
  'Australia',
  'Bangladesh',
  'Canada',
  'China',
  'India',
  'Japan',
  'Malaysia',
  'Nepal',
  'Pakistan',
  'United Kingdom',
  'United States',
  'Other',
]
function Field({ Icon, label, children, select }) {
  return (
    <label>
      {label}
      <em> *</em>
      <span className="au-field">
        <Icon />
        {children}
        {select && <ChevronDown />}
      </span>
    </label>
  )
}
function Register({ query, db, update, go, toast, mentors }) {
  const [role, setRole] = useState('student')
  const [visible, setVisible] = useState(false)
  const [terms, setTerms] = useState(false)
  const [custom, setCustom] = useState(false)
  const [error, setError] = useState('')
  const selectedRole = query.get('role')
  useEffect(
    () => setRole(roles.some(([key]) => key === selectedRole) ? selectedRole : 'student'),
    [selectedRole],
  )
  function register(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = data.get('name').trim()
    const university = data.get(custom ? 'custom' : 'university').trim()
    if (!name || !university) return setError('Please enter your name and university.')
    const profile = {
      name,
      email: data.get('email').trim(),
      country: data.get('country'),
      university,
      kind: role,
    }
    if (role === 'mentor') {
      const mentor = mentors.find((m) => m.id === db.mentorId)
      const application = {
        id: crypto.randomUUID(),
        name,
        university,
        tags: [data.get('area')],
        photo: './images/symbol.webp',
        status: 'pending',
        date: new Date().toISOString(),
      }
      update({ applications: [application, ...db.applications], role: 'mentor' })
      toast(
        'Application added to the demo verification queue. Previewing the portal as ' +
          mentor.name +
          '.',
      )
      go('/mentor')
    } else {
      update({ profile, role: 'student' })
      toast('Demo profile created. You can now explore the student portal.')
      go('/student')
    }
  }
  return (
    <section className="au-card card">
      <h2>Create your ResearchConnect account</h2>
      <div className="au-roles">
        {roles.map(([key, label, Icon]) => (
          <button key={key} aria-pressed={key === role} onClick={() => setRole(key)}>
            <Icon />
            {label}
          </button>
        ))}
      </div>
      <form onSubmit={register}>
        <Field Icon={UserRound} label="Full name">
          <input
            name="name"
            placeholder="Enter your full name"
            maxLength={70}
            autoComplete="off"
            required
          />
        </Field>
        <Field Icon={Mail} label="University email">
          <input
            required
            type="email"
            name="email"
            autoComplete="off"
            placeholder="Enter your university email (e.g., name@university.edu)"
          />
        </Field>
        <div className="au-pair">
          <Field Icon={Globe} label="Country" select>
            <select name="country" required defaultValue="">
              <option value="" disabled>
                Select your country
              </option>
              {countries.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field Icon={Landmark} label="University" select>
            <select
              name="university"
              required
              defaultValue=""
              onChange={(e) => setCustom(e.target.value === 'Other')}
            >
              <option value="" disabled>
                Select your university
              </option>
              {[...universities, 'Other'].map((u) => (
                <option key={u}>{u}</option>
              ))}
            </select>
          </Field>
        </div>
        {custom && (
          <Field Icon={Landmark} label="University name">
            <input name="custom" required placeholder="Enter your university" maxLength={100} />
          </Field>
        )}
        {role === 'mentor' && (
          <Field Icon={FlaskConical} label="Research area" select>
            <select name="area" required defaultValue="">
              <option disabled value="">
                Select your primary research area
              </option>
              {mentors.map((m) => (
                <option key={m.id}>{m.area}</option>
              ))}
            </select>
          </Field>
        )}
        <Field Icon={LockKeyhole} label="Password">
          <input
            type={visible ? 'text' : 'password'}
            minLength={8}
            autoComplete="new-password"
            required
            placeholder="Use a demo password (at least 8 characters)"
          />
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            aria-label={visible ? 'Hide password' : 'Show password'}
          >
            {visible ? <EyeOff /> : <Eye />}
          </button>
        </Field>
        <div className="au-agree">
          <input id="agree" required type="checkbox" />
          <label htmlFor="agree">I agree to the </label>
          <button type="button" onClick={() => setTerms(true)}>
            Terms and conditions
          </button>
          <em>*</em>
        </div>
        {error && <span role="alert">{error}</span>}
        <button className="btn au-submit" type="submit">
          {role === 'mentor' ? 'Submit mentor application' : 'Create account'}
        </button>
      </form>
      <p>
        Already have an account? <a href="#/login">Login to ResearchConnect</a>
      </p>
      {terms && (
        <Modal title="Demo terms and conditions" close={() => setTerms(false)}>
          <p>
            This university project demonstrates research mentorship with fictional profiles. Use sample
            information and files only.
          </p>
          <p>
            Profile details, requests and messages stay in this browser. The password field tests the
            form and is discarded. No account is created on a server and no email is sent.
          </p>
          <p>You can clear your local demo data from the login page.</p>
          <footer>
            <button className="btn" onClick={() => setTerms(false)}>
              Close
            </button>
          </footer>
        </Modal>
      )}
    </section>
  )
}

function Login({ db, update, go, toast }) {
  const [reset, setReset] = useState(false)
  return (
    <section className="au-card au-login card">
      <h2>Login to ResearchConnect</h2>
      <p>Choose a demo role to explore the platform. All changes stay in this browser.</p>
      {[
        ['student', GraduationCap, 'Student or Researcher', 'Find mentors and track your requests'],
        ['mentor', Users, 'Academic Mentor', 'Review requests and manage availability'],
        ['admin', ShieldCheck, 'Admin', 'Review applications and platform activity'],
      ].map(([role, Icon, title, body]) => (
        <button
          key={role}
          className="au-demo"
          onClick={() => {
            update({ role })
            go('/' + role)
          }}
        >
          <Icon />
          <span>
            <b>{title}</b>
            {body}
          </span>
          <ArrowRight />
        </button>
      ))}
      <p>
        New to ResearchConnect? <a href="#/register">Create an account</a>
      </p>
      <button className="au-reset" onClick={() => setReset(true)}>
        <RotateCcw size={16} /> Reset demo data
      </button>
      {reset && (
        <Modal title="Reset demo data?" close={() => setReset(false)}>
          <p>
            This removes your local profile, requests, saved resources, messages and attached files from
            this browser. The original examples will return.
          </p>
          <footer>
            <button className="btn outline" onClick={() => setReset(false)}>
              Cancel
            </button>
            <button
              className="btn"
              onClick={async () => {
                let cleared = true
                try {
                  await clearFiles()
                } catch {
                  cleared = false
                }
                update({
                  ...Object.fromEntries(Object.keys(db).map((k) => [k, undefined])),
                  ...initialState(),
                })
                setReset(false)
                toast(
                  cleared ? 'Demo data reset.' : 'Demo reset. Local attachments could not be removed.',
                )
              }}
            >
              Reset demo
            </button>
          </footer>
        </Modal>
      )}
    </section>
  )
}

export function Auth(props) {
  const joining = props.page === 'register'
  return (
    <main className="au-page">
      <div className="au-left">
        <h1>
          {joining ? 'Join ResearchConnect' : 'Welcome back'} <br />
          {joining ? 'and Advance Your' : 'to'}{' '}
          <span>{joining ? 'Research Journey.' : 'ResearchConnect.'}</span>
        </h1>
        <i className="rc-line" />
        <p>
          {joining
            ? 'Create your account to explore research areas, connect with academic mentors, build your skills, and be part of a vibrant university research community.'
            : 'Continue your research journey, connect with academic mentors and keep track of your progress.'}
        </p>
        <div className="au-benefits">
          <span>
            <GraduationCap />
            Explore Research Opportunities
          </span>
          <span>
            <Users />
            Connect with Mentors
          </span>
          <span>
            <ChartNoAxesCombined />
            Develop Research Skills
          </span>
        </div>
        <div className="au-picture">
          <Picture src="./images/students.webp" alt="University students working on a laptop" />
          <small>
            <Info size={18} /> Demo only. Use sample details and a test password.
          </small>
        </div>
      </div>
      {joining ? <Register {...props} /> : <Login {...props} />}
    </main>
  )
}
