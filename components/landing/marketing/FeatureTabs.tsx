/* eslint-disable @next/next/no-img-element -- Keep the supplied landing page image elements and dimensions. */
import type { CSSProperties } from "react";

export function FeatureTabs() {
  return (
    <section aria-label="What you can do with SPnovate" className="feats" data-s="0" id="features">
      <div aria-label="Find, book, learn and teach" className="tabs" role="tablist">
        <button aria-controls="p0" className="ftab" id="t0" role="tab">
          Find
          <svg aria-hidden="true">
            <rect>
            </rect>
            <rect pathLength="1">
            </rect>
          </svg>
        </button>
        <button aria-controls="p1" className="ftab" id="t1" role="tab">
          Book
          <svg aria-hidden="true">
            <rect>
            </rect>
            <rect pathLength="1">
            </rect>
          </svg>
        </button>
        <button aria-controls="p2" className="ftab" id="t2" role="tab">
          Learn
          <svg aria-hidden="true">
            <rect>
            </rect>
            <rect pathLength="1">
            </rect>
          </svg>
        </button>
        <button aria-controls="p3" className="ftab" id="t3" role="tab">
          Teach
          <svg aria-hidden="true">
            <rect>
            </rect>
            <rect pathLength="1">
            </rect>
          </svg>
        </button>
        <button className="halt" id="halt">
        </button>
      </div>
      <div className="heads">
        <div aria-labelledby="t0" className="fhead" id="p0" role="tabpanel">
          <h2>
            Find the right tutor
          </h2>
          <p>
            Filter by subject, location, availability and rating. Every profile shows qualifications, subjects taught and how far the tutor is from you, so you can choose with confidence.
          </p>
        </div>
        <div aria-labelledby="t1" className="fhead" id="p1" role="tabpanel">
          <h2>
            Book in a few clicks
          </h2>
          <p>
            Pick your subject, schedule and payment option, and see the full cost before you confirm. No back-and-forth and no surprise fees.
          </p>
        </div>
        <div aria-labelledby="t2" className="fhead" id="p2" role="tabpanel">
          <h2>
            Learn and stay on track
          </h2>
          <p>
            Follow every session booked, completed and pending from one dashboard. Message your tutor, watch demo videos and revisit resources between lessons.
          </p>
        </div>
        <div aria-labelledby="t3" className="fhead" id="p3" role="tabpanel">
          <h2>
            Teach on your terms
          </h2>
          <p>
            Tutors set up their subjects, respond to booking requests, share resources and get paid securely. Verified profiles build trust from the very first session.
          </p>
        </div>
      </div>
      <div aria-hidden="true" className="win2" id="win2">
        <div className="scr" id="x0">
          <img alt="" height="1676" loading="lazy" src="/marketing-landing/img/screen-explore.webp" width="2592" />
          <div className="spot fsel" id="s1" style={{"--x": "269", "--y": "569", "--w": "476", "--h": "63"} as CSSProperties}>
            Mathematics
          </div>
          <div className="spot fsel" id="s2" style={{"--x": "1319", "--y": "569", "--w": "476", "--h": "63"} as CSSProperties}>
            Mondays
          </div>
          <div className="spot fdrop" id="d1" style={{"--x": "269", "--y": "644", "--w": "476", "--h": "280"} as CSSProperties}>
            <span>
              English
            </span>
            <span>
              Mathematics
            </span>
            <span>
              Physics
            </span>
            <span>
              IELTS
            </span>
          </div>
          <div className="spot fdrop" id="d2" style={{"--x": "1319", "--y": "644", "--w": "476", "--h": "216"} as CSSProperties}>
            <span>
              Mondays
            </span>
            <span>
              Wednesdays
            </span>
            <span>
              Fridays
            </span>
          </div>
          <div className="spot tcard" style={{"--x": "219", "--y": "867", "--w": "1055", "--h": "393"} as CSSProperties}>
            <div>
              <img alt="" src="/marketing-landing/img/tutor.webp" />
              <span>
                <b>
                  Oluyinka Emmanuel
                </b>
                Software engineer · B.sc, M.sc
                <em>
                  <span>
                    Mathematics
                  </span>
                  <span>
                    Physics
                  </span>
                  <span>
                    Further mathematics
                  </span>
                </em>
                <p>
                  Oniru, Victoria Island · 
                  <strong>
                    5km
                  </strong>
                   from you
                </p>
              </span>
              <span className="rate">
                4.5
              </span>
            </div>
            <u>
              Send message
            </u>
            <u>
              Book tutor
            </u>
          </div>
          <div className="spot tcard" style={{"--x": "1312", "--y": "867", "--w": "1055", "--h": "393"} as CSSProperties}>
            <div>
              <img alt="" src="/marketing-landing/img/iniobong.webp" />
              <span>
                <b>
                  Iniobong Udo
                </b>
                English teacher · B.A
                <em>
                  <span>
                    IELTS
                  </span>
                  <span>
                    English
                  </span>
                </em>
                <p>
                  Lekki Phase 1 · 
                  <strong>
                    3km
                  </strong>
                   from you
                </p>
              </span>
              <span className="rate">
                4.7
              </span>
            </div>
            <u>
              Send message
            </u>
            <u>
              Book tutor
            </u>
          </div>
          <div className="spot tcard" style={{"--x": "219", "--y": "1298", "--w": "1055", "--h": "393"} as CSSProperties}>
            <div>
              <img alt="" src="/marketing-landing/img/enzo.webp" />
              <span>
                <b>
                  Enzo Bassey
                </b>
                Maths teacher · B.Ed
                <em>
                  <span>
                    Mathematics
                  </span>
                  <span>
                    Common Entrance
                  </span>
                </em>
                <p>
                  Ikoyi · 
                  <strong>
                    8km
                  </strong>
                   from you
                </p>
              </span>
              <span className="rate">
                4.6
              </span>
            </div>
            <u>
              Send message
            </u>
            <u>
              Book tutor
            </u>
          </div>
          <div className="spot tcard" style={{"--x": "1312", "--y": "1298", "--w": "1055", "--h": "393"} as CSSProperties}>
            <div>
              <img alt="" src="/marketing-landing/img/sandra.webp" />
              <span>
                <b>
                  Sandra Bello
                </b>
                Science tutor · B.sc
                <em>
                  <span>
                    Biology
                  </span>
                  <span>
                    Chemistry
                  </span>
                </em>
                <p>
                  Yaba · 
                  <strong>
                    12km
                  </strong>
                   from you
                </p>
              </span>
              <span className="rate">
                4.4
              </span>
            </div>
            <u>
              Send message
            </u>
            <u>
              Book tutor
            </u>
          </div>
          <div className="ptr">
            <svg viewBox="0 0 24 24">
              <path d="M4 2.500 20 11l-7 2-3.200 7z" fill="#181745" stroke="#fff" strokeLinejoin="round" strokeWidth="1.800">
              </path>
            </svg>
          </div>
        </div>
        <div className="scr" id="x1">
          <img alt="" height="1676" loading="lazy" src="/marketing-landing/img/screen-profile.webp" width="2592" />
          <div className="spot veil" id="ve" style={{"--x": "0", "--y": "0", "--w": "2592", "--h": "1676"} as CSSProperties}>
          </div>
          <div className="spot side2" id="sd" style={{"--x": "1690", "--y": "24", "--w": "878", "--h": "1480"} as CSSProperties}>
            <h3>
              Book a session
            </h3>
            <div className="who2">
              <img alt="" src="/marketing-landing/img/tutor.webp" />
              <span>
                <b>
                  Oluyinka Emmanuel
                </b>
                <small>
                  Common Entrance · ₦3,500 an hour
                </small>
              </span>
            </div>
            <div className="lab" style={{"top": "19.500%"} as CSSProperties}>
              Which days suit you?
            </div>
            <div className="pick" id="days" style={{"top": "23%"} as CSSProperties}>
              <span>
                Monday
              </span>
              <span>
                Wednesday
              </span>
              <span>
                Friday
              </span>
            </div>
            <div className="lab" style={{"top": "31.500%"} as CSSProperties}>
              Hours per day
            </div>
            <div className="pick" style={{"top": "35%"} as CSSProperties}>
              <span className="sel">
                1 hour
              </span>
              <span>
                2 hours
              </span>
              <span>
                3 hours
              </span>
            </div>
            <div className="est" id="est">
              <div>
                Cost estimate
              </div>
              <div>
                <span>
                  Tutor’s fee
                </span>
                <span>
                </span>
              </div>
              <div>
                <span>
                  Finder’s fee
                </span>
                <span>
                  ₦500.00
                </span>
              </div>
              <div>
                <span>
                  VAT on finder’s fee (7.5%)
                </span>
                <span>
                  ₦37.50
                </span>
              </div>
              <div>
                <span>
                  Total cost
                </span>
                <span>
                </span>
              </div>
            </div>
            <div className="payb" id="payb">
            </div>
          </div>
          <div className="ptr">
            <svg viewBox="0 0 24 24">
              <path d="M4 2.500 20 11l-7 2-3.200 7z" fill="#181745" stroke="#fff" strokeLinejoin="round" strokeWidth="1.800">
              </path>
            </svg>
          </div>
        </div>
        <div className="scr" id="x2">
          <img alt="" height="1676" loading="lazy" src="/marketing-landing/img/screen-resources.webp" width="2592" />
          <div className="spot ltab" id="lt0" style={{"--x": "270", "--y": "216", "--w": "152", "--h": "60"} as CSSProperties}>
            Videos
          </div>
          <div className="spot ltab" id="lt1" style={{"--x": "446", "--y": "216", "--w": "130", "--h": "60"} as CSSProperties}>
            PDF
          </div>
          <div className="spot lcard vid" style={{"--x": "270", "--y": "356", "--w": "467", "--h": "340"} as CSSProperties}>
            <b>
              Fractions explained
            </b>
            A short lesson with worked examples from your tutor.
            <u>
              Watch video
            </u>
          </div>
          <div className="spot lcard vid" style={{"--x": "799", "--y": "356", "--w": "467", "--h": "340"} as CSSProperties}>
            <b>
              Speaking practice
            </b>
            Warm-up questions with sample answers to compare.
            <u>
              Watch video
            </u>
          </div>
          <div className="spot lcard vid" style={{"--x": "1326", "--y": "356", "--w": "467", "--h": "340"} as CSSProperties}>
            <b>
              Exam day tips
            </b>
            How to plan your time and check your answers.
            <u>
              Watch video
            </u>
          </div>
          <div className="spot lcard vid" style={{"--x": "1854", "--y": "356", "--w": "467", "--h": "340"} as CSSProperties}>
            <b>
              Essay planning
            </b>
            Turn a question into a clear outline in ten minutes.
            <u>
              Watch video
            </u>
          </div>
          <div className="spot lcard vid" style={{"--x": "270", "--y": "758", "--w": "467", "--h": "340"} as CSSProperties}>
            <b>
              Reading for detail
            </b>
            Find the answer without reading every word twice.
            <u>
              Watch video
            </u>
          </div>
          <div className="spot lcard vid" style={{"--x": "799", "--y": "758", "--w": "467", "--h": "340"} as CSSProperties}>
            <b>
              Number patterns
            </b>
            Spot the rule, then use it on harder questions.
            <u>
              Watch video
            </u>
          </div>
          <div className="spot lcard vid" style={{"--x": "1326", "--y": "758", "--w": "467", "--h": "340"} as CSSProperties}>
            <b>
              Common mistakes
            </b>
            The errors that cost marks, and how to avoid them.
            <u>
              Watch video
            </u>
          </div>
          <div className="spot lcard vid" style={{"--x": "1854", "--y": "758", "--w": "467", "--h": "340"} as CSSProperties}>
            <b>
              Getting started
            </b>
            What to bring and how your first session works.
            <u>
              Watch video
            </u>
          </div>
          <div className="spot lcard pdf" style={{"--x": "270", "--y": "356", "--w": "467", "--h": "340"} as CSSProperties}>
            <b>
              Practice paper 3
            </b>
            Timed questions with a full answer sheet.
            <u>
              Open PDF
            </u>
          </div>
          <div className="spot lcard pdf" style={{"--x": "799", "--y": "356", "--w": "467", "--h": "340"} as CSSProperties}>
            <b>
              Times tables quiz
            </b>
            Quick checks for between your lessons.
            <u>
              Open PDF
            </u>
          </div>
          <div className="spot lcard pdf" style={{"--x": "1326", "--y": "356", "--w": "467", "--h": "340"} as CSSProperties}>
            <b>
              IELTS word list
            </b>
            Useful words grouped by topic.
            <u>
              Open PDF
            </u>
          </div>
          <div className="spot lcard pdf" style={{"--x": "1854", "--y": "356", "--w": "467", "--h": "340"} as CSSProperties}>
            <b>
              Revision planner
            </b>
            A weekly plan you can fill in and share.
            <u>
              Open PDF
            </u>
          </div>
          <div className="ptr">
            <svg viewBox="0 0 24 24">
              <path d="M4 2.500 20 11l-7 2-3.200 7z" fill="#181745" stroke="#fff" strokeLinejoin="round" strokeWidth="1.800">
              </path>
            </svg>
          </div>
        </div>
        <div className="scr" id="x3">
          <img alt="" height="1676" loading="lazy" src="/marketing-landing/img/screen-tutor.webp" width="2592" />
          <div className="spot num4" style={{"--x": "257", "--y": "802", "--w": "200", "--h": "62"} as CSSProperties}>
            96%
          </div>
          <div className="spot num4" id="n4" style={{"--x": "988", "--y": "802", "--w": "200", "--h": "62"} as CSSProperties}>
          </div>
          <div className="spot ttab" style={{"--x": "219", "--y": "1002", "--w": "1046", "--h": "438"} as CSSProperties}>
            <div className="hd">
              <span>
                Student
              </span>
              <span>
                Subject
              </span>
              <span>
                Status
              </span>
            </div>
            <div className="row5">
              <span>
                David Lawal
              </span>
              <span>
                Entrance Exams
              </span>
              <span className="st" style={{"--sc": "#0077d9"} as CSSProperties}>
                Awaiting approval
              </span>
            </div>
            <div className="row5">
              <span>
                Elizabeth Obi
              </span>
              <span>
                Entrance Exams
              </span>
              <span className="st" style={{"--sc": "#a855f7"} as CSSProperties}>
                Ongoing
              </span>
            </div>
            <div className="row5">
              <span>
                Regina Akpan
              </span>
              <span>
                IELTS
              </span>
              <span className="st" style={{"--sc": "#a855f7"} as CSSProperties}>
                Ongoing
              </span>
            </div>
            <div className="row5">
              <span>
                Quadri Ahmed
              </span>
              <span>
                Entrance Exams
              </span>
              <span className="st" style={{} as CSSProperties}>
                Completed
              </span>
            </div>
            <div className="row5">
              <span>
                Ekene Ezegbunam
              </span>
              <span>
                IELTS
              </span>
              <span className="st" style={{} as CSSProperties}>
                Completed
              </span>
            </div>
          </div>
          <div className="spot ask2" id="ask" style={{"--x": "330", "--y": "560", "--w": "860", "--h": "372"} as CSSProperties}>
            <small>
              New booking request
            </small>
            <b>
              David Lawal · Entrance Exams
            </b>
            Mondays and Wednesdays · Evening
            <br />
            2 weeks · 1 hour a day
            <u>
              Decline
            </u>
            <u>
            </u>
          </div>
          <div className="ptr">
            <svg viewBox="0 0 24 24">
              <path d="M4 2.500 20 11l-7 2-3.200 7z" fill="#181745" stroke="#fff" strokeLinejoin="round" strokeWidth="1.800">
              </path>
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
