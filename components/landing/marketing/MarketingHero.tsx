/* eslint-disable @next/next/no-img-element -- Keep the supplied landing page image elements and dimensions. */
import type { CSSProperties } from "react";

export function MarketingHero() {
  return (
    <header className="hero" id="hero">
      <div className="clip">
        <img alt="" className="leaf" src="/marketing-landing/img/leaf-hero.svg" />
      </div>
      <div className="words">
        <h1>
          <span>
            The right tutor,
          </span>
          <span>
            right when you need them.
          </span>
        </h1>
        <p>
          Find qualified tutors near you or online, book sessions in minutes, and keep every lesson, message and payment in one place.
        </p>
        <div className="go">
          <a className="btn solid" href="/signup">
            Find a tutor
          </a>
          <a className="btn line" href="/signup">
            Become a tutor
          </a>
        </div>
      </div>
      <div className="stage">
        <div aria-label="The SPnovate student dashboard, with sessions booked, completed and ongoing, a list of bookings and messages from tutors." className="win" role="img">
          <div aria-hidden="true" className="box">
            <img alt="" className="wide" height="1676" src="/marketing-landing/img/screen-student.webp" width="2592" />
            <img alt="" className="small" height="1804" src="/marketing-landing/img/screen-phone.webp" width="880" />
            <div className="wide">
              <div className="at stat" data-k="booked" style={{"--x": "220", "--y": "500", "--w": "495", "--h": "166", "--i": "0"} as CSSProperties}>
                <b>
                </b>
              </div>
              <div className="at stat" data-k="done" style={{"--x": "773", "--y": "500", "--w": "495", "--h": "166", "--i": "1"} as CSSProperties}>
                <b>
                </b>
              </div>
              <div className="at stat" data-k="live" style={{"--x": "1326", "--y": "500", "--w": "495", "--h": "166", "--i": "2"} as CSSProperties}>
                <b>
                </b>
              </div>
              <div className="at stat" data-k="wait" style={{"--x": "1878", "--y": "500", "--w": "495", "--h": "166", "--i": "3"} as CSSProperties}>
                <b>
                </b>
              </div>
              <div className="at row5" style={{"--x": "220", "--y": "846.0", "--w": "1044", "--h": "73.6", "--i": "0"} as CSSProperties}>
                <span>
                  Oluyinka Emmanuel
                </span>
                <span>
                  Mathematics
                </span>
                <span className="st" style={{} as CSSProperties}>
                  Completed
                </span>
              </div>
              <div className="at row5" style={{"--x": "220", "--y": "919.6", "--w": "1044", "--h": "73.6", "--i": "1"} as CSSProperties}>
                <span>
                  Mr. Akin-akintaylor
                </span>
                <span>
                  IELTS
                </span>
                <span className="st" style={{} as CSSProperties}>
                  Completed
                </span>
              </div>
              <div className="at row5" style={{"--x": "220", "--y": "993.2", "--w": "1044", "--h": "73.6", "--i": "2"} as CSSProperties}>
                <span>
                  Iniobong Udo
                </span>
                <span>
                  Common Entrance
                </span>
                <span className="st" style={{"--sc": "#a855f7"} as CSSProperties}>
                  Ongoing
                </span>
              </div>
              <div className="at row5" style={{"--x": "220", "--y": "1066.8", "--w": "1044", "--h": "73.6", "--i": "3"} as CSSProperties}>
                <span>
                  Enzo Bassey
                </span>
                <span>
                  Physics
                </span>
                <span className="st" style={{"--sc": "#a855f7"} as CSSProperties}>
                  Ongoing
                </span>
              </div>
              <div className="at row5" style={{"--x": "220", "--y": "1140.4", "--w": "1044", "--h": "73.6", "--i": "4"} as CSSProperties}>
                <span>
                  Sandra Bello
                </span>
                <span>
                  English
                </span>
                <span className="st" style={{"--sc": "#0077d9"} as CSSProperties}>
                  Awaiting approval
                </span>
              </div>
              <div className="at msg" style={{"--x": "1360", "--y": "874", "--w": "986", "--h": "112", "--i": "2"} as CSSProperties}>
                <img alt="" src="/marketing-landing/img/tutor.webp" />
                <span>
                  <b>
                    Oluyinka Emmanuel
                  </b>
                  Great. See you on Monday at 5 PM.
                </span>
                <i>
                  1
                </i>
              </div>
              <div className="at msg" style={{"--x": "1360", "--y": "986", "--w": "986", "--h": "112", "--i": "3"} as CSSProperties}>
                <img alt="" src="/marketing-landing/img/iniobong.webp" />
                <span>
                  <b>
                    Iniobong Udo
                  </b>
                  I’ve shared a practice paper with you.
                </span>
                <i>
                  1
                </i>
              </div>
              <div className="at msg" style={{"--x": "1360", "--y": "1098", "--w": "986", "--h": "112", "--i": "4"} as CSSProperties}>
                <img alt="" src="/marketing-landing/img/enzo.webp" />
                <span>
                  <b>
                    Enzo Bassey
                  </b>
                  Which day works best for you?
                </span>
                <i>
                  1
                </i>
              </div>
            </div>
            <div className="small">
              <div className="at stat" data-k="live" style={{"--x": "40", "--y": "960", "--w": "380", "--h": "217", "--i": "0"} as CSSProperties}>
                <b>
                </b>
              </div>
              <div className="at stat" data-k="wait" style={{"--x": "460", "--y": "960", "--w": "380", "--h": "217", "--i": "1"} as CSSProperties}>
                <b>
                </b>
              </div>
              <div className="at stat" data-k="booked" style={{"--x": "40", "--y": "1218", "--w": "380", "--h": "217", "--i": "2"} as CSSProperties}>
                <b>
                </b>
              </div>
              <div className="at stat" data-k="done" style={{"--x": "460", "--y": "1218", "--w": "380", "--h": "217", "--i": "3"} as CSSProperties}>
                <b>
                </b>
              </div>
            </div>
          </div>
        </div>
      </div>
      <button aria-label="Pause the movement" className="hold" id="hold">
      </button>
    </header>
  );
}
