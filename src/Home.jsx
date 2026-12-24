import { Picture } from './Picture'
import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  MapPin,
  NotebookPen,
  Sprout,
  UserRoundSearch,
} from 'lucide-react'
import { workshops } from './learning'
import './home.css'

const steps = [
  [
    UserRoundSearch,
    'Explore & Find',
    'Browse research areas and discover verified academic mentors.',
    '/mentors',
  ],
  [
    CalendarCheck,
    'Connect',
    'Reach out and discuss your research interests and goals.',
    '/mentors/anjali?request=1',
  ],
  [
    Sprout,
    'Learn & Collaborate',
    'Get guidance, build research skills, and develop your ideas.',
    '/resources',
  ],
  [
    NotebookPen,
    'Advance Your Research',
    'Refine your work, gain confidence, and move closer to impactful research.',
    '/resources?category=guides',
  ],
]
export function Home() {
  return (
    <main className="rc-home">
      <section className="rc-hero">
        <Picture
          className="rc-hero-image"
          src="./images/hero.webp"
          alt="Students working together on campus, academic mentoring and a laboratory researcher"
          fetchPriority="high"
        />
        <div className="rc-hero-text">
          <h1>
            Connecting Curious Minds
            <br />
            with <span>Academic Expertise.</span>
          </h1>
          <i className="rc-line" />
          <p>
            A university research mentorship platform that connects students with verified academic
            mentors to explore ideas, build skills, and advance meaningful research.
          </p>
          <div className="rc-calls">
            <a href="#/mentors">
              Find Your Mentor <ArrowRight />
            </a>
            <a href="#/register?role=mentor">Become a Mentor</a>
          </div>
          <a href="#/areas" className="rc-explore">
            Explore Research Areas <ArrowRight />
          </a>
        </div>
      </section>
      <div className="rc-initiative">
        <p>
          An initiative of the <strong>Professional Development Avenue,</strong> Rotaract Club of Uva
          Wellassa University – Badulla
        </p>
      </div>
      <div className="rc-home-content">
        <section>
          <h2>How It Works</h2>
          <i className="rc-line" />
          <p>A simple path to meaningful research mentorship.</p>
          <div className="rc-steps">
            {steps.map(([Icon, heading, body, url]) => (
              <a href={'#' + url} key={heading}>
                <span>
                  <Icon />
                </span>
                <h3>{heading}</h3>
                <p>{body}</p>
                <ArrowRight className="rc-next" />
              </a>
            ))}
          </div>
        </section>
        <section className="rc-workshops">
          <h2>Upcoming Workshops</h2>
          <i className="rc-line" />
          <p>Build essential research skills with expert-led workshops.</p>
          <div className="rc-workshop-list">
            {workshops.map((item) => (
              <a key={item.id} href={'#/resources?category=workshops&open=' + item.id}>
                <Picture src={'./images/' + item.id + '.webp'} alt="" />
                <div>
                  <h3>{item.title}</h3>
                  <p>
                    <span>
                      <CalendarDays />
                      {item.date}
                    </span>
                    <span>
                      <MapPin />
                      {item.location}
                    </span>
                  </p>
                </div>
                <span className="rc-workshop-arrow">
                  <ArrowRight />
                </span>
              </a>
            ))}
          </div>
        </section>
        <svg
          className="rc-home-ribbon"
          viewBox="0 0 1672 185"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path fill="#dff8ba" d="M0,9Q89,174 514,185H0Z" />
          <path fill="#c8f2cc" d="M0,115Q150,176 342,162T550,185H0Z" />
          <path fill="#84bf00" d="M0,103Q154,181 300,185H0Z" />
          <path fill="#b8df19" d="M1340,185Q1481,135 1672,185Z" />
          <path fill="#91ce00" opacity=".8" d="M1510,185Q1594,165 1672,128V185Z" />
        </svg>
      </div>
    </main>
  )
}
