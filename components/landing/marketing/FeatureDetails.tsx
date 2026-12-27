/* eslint-disable @next/next/no-img-element -- Keep the supplied landing page image elements and dimensions. */
import type { CSSProperties } from "react";

export function FeatureDetails() {
  return (
    <section aria-labelledby="allf-h" className="allf" id="all-features">
      <div>
        <h2 id="allf-h">
          <span>
            Everything learning needs.
          </span>
          <span>
            From search to last session.
          </span>
        </h2>
        <div className="acc" id="acc">
          <ul>
            <li className="strip open" style={{"--n": "0"} as CSSProperties}>
              <div aria-hidden="true" className="sc">
                <div className="art">
                  <div className="crd p2" style={{"left": "2.4em", "top": "3.2em", "width": "19em"} as CSSProperties}>
                    <b>
                      What do you want to learn?
                    </b>
                    <p style={{"margin": ".6em 0 .7em"} as CSSProperties}>
                      <span className="nme">
                        IELTS
                      </span>
                      <span className="nme">
                        Mondays
                      </span>
                      <span className="nme">
                        Near me
                      </span>
                    </p>
                  </div>
                  <div className="crd p2" style={{"--i": "1", "left": "4.6em", "top": "10.4em", "width": "17.500em", "display": "flex", "gap": ".9em", "alignItems": "center"} as CSSProperties}>
                    <img alt="" loading="lazy" src="/marketing-landing/img/iniobong.webp" style={{"width": "3.4em", "height": "3.4em", "borderRadius": ".8em"} as CSSProperties} />
                    <span>
                      <b>
                        Iniobong Udo
                      </b>
                      <br />
                      ★ 4.7 · 3km from you
                    </span>
                  </div>
                  <div className="crd p2" style={{"--i": "2", "left": "2.4em", "top": "16.2em", "width": "17.500em", "display": "flex", "gap": ".9em", "alignItems": "center"} as CSSProperties}>
                    <img alt="" loading="lazy" src="/marketing-landing/img/tutor.webp" style={{"width": "3.4em", "height": "3.4em", "borderRadius": ".8em"} as CSSProperties} />
                    <span>
                      <b>
                        Oluyinka Emmanuel
                      </b>
                      <br />
                      ★ 4.5 · 5km from you
                    </span>
                  </div>
                </div>
              </div>
              <button aria-controls="f0" aria-expanded="true" className="grab">
                <span aria-hidden="true" className="no">
                  01
                </span>
                <span className="vt">
                  Find a tutor
                </span>
              </button>
              <div className="inf" id="f0">
                <h3>
                  Find a tutor
                </h3>
                <p>
                  Search by subject, days, time, rating and distance. Allow your location to see tutors nearby first.
                </p>
                <div>
                  <em>
                    Free to search
                  </em>
                  <a href="/signup">
                    Find a tutor
                    <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.400" viewBox="0 0 24 24">
                      <path d="M4 12h15M13 6l6 6-6 6">
                      </path>
                    </svg>
                  </a>
                </div>
              </div>
            </li>
            <li className="strip" style={{"--n": "1"} as CSSProperties}>
              <div aria-hidden="true" className="sc">
                <div className="art">
                  <div className="crd p2" style={{"left": "2.4em", "top": "3.2em", "width": "19em"} as CSSProperties}>
                    <div style={{"display": "flex", "gap": ".9em", "alignItems": "center"} as CSSProperties}>
                      <img alt="" loading="lazy" src="/marketing-landing/img/tutor.webp" style={{"width": "3.8em", "height": "3.8em", "borderRadius": ".9em"} as CSSProperties} />
                      <span>
                        <b style={{"fontSize": "1.1em"} as CSSProperties}>
                          Oluyinka Emmanuel
                        </b>
                        <br />
                        <span className="nt">
                          ✓ Verified tutor
                        </span>
                      </span>
                    </div>
                    <div style={{"display": "flex", "alignItems": "center", "gap": ".6em", "marginTop": ".6em", "color": "#3c38ab"} as CSSProperties}>
                      <svg fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" style={{"width": "1.2em", "flex": "none"} as CSSProperties} viewBox="0 0 24 24">
                        <path d="m5 12.500 4.500 4.500L19 7.500">
                        </path>
                      </svg>
                      <span style={{"color": "var(--ink)"} as CSSProperties}>
                        Identity confirmed
                      </span>
                    </div>
                    <div style={{"display": "flex", "alignItems": "center", "gap": ".6em", "marginTop": ".6em", "color": "#3c38ab"} as CSSProperties}>
                      <svg fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" style={{"width": "1.2em", "flex": "none"} as CSSProperties} viewBox="0 0 24 24">
                        <path d="m5 12.500 4.500 4.500L19 7.500">
                        </path>
                      </svg>
                      <span style={{"color": "var(--ink)"} as CSSProperties}>
                        Background checked
                      </span>
                    </div>
                    <div style={{"display": "flex", "alignItems": "center", "gap": ".6em", "marginTop": ".6em", "color": "#3c38ab"} as CSSProperties}>
                      <svg fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" style={{"width": "1.2em", "flex": "none"} as CSSProperties} viewBox="0 0 24 24">
                        <path d="m5 12.500 4.500 4.500L19 7.500">
                        </path>
                      </svg>
                      <span style={{"color": "var(--ink)"} as CSSProperties}>
                        Application reviewed
                      </span>
                    </div>
                  </div>
                  <div className="crd p2" style={{"--i": "1", "left": "9em", "top": "16.8em", "padding": ".7em 1.2em", "background": "var(--soft)", "whiteSpace": "nowrap"} as CSSProperties}>
                    Ready for bookings
                  </div>
                </div>
              </div>
              <button aria-controls="f1" aria-expanded="false" className="grab">
                <span aria-hidden="true" className="no">
                  02
                </span>
                <span className="vt">
                  Verified tutors
                </span>
              </button>
              <div className="inf" id="f1">
                <h3>
                  Verified tutors
                </h3>
                <p>
                  Tutors confirm who they are, and our team reviews every application before a profile goes live.
                </p>
                <div>
                  <a href="/signup">
                    Find a tutor
                    <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.400" viewBox="0 0 24 24">
                      <path d="M4 12h15M13 6l6 6-6 6">
                      </path>
                    </svg>
                  </a>
                </div>
              </div>
            </li>
            <li className="strip" style={{"--n": "2"} as CSSProperties}>
              <div aria-hidden="true" className="sc">
                <div className="art">
                  <div className="crd p2" style={{"left": "2.4em", "top": "3.2em", "width": "19em"} as CSSProperties}>
                    <b>
                      Which days suit you?
                    </b>
                    <div style={{"display": "flex", "gap": ".45em", "margin": ".8em 0 .2em"} as CSSProperties}>
                      <span style={{"flex": "1", "textAlign": "center", "padding": ".5em 0", "borderRadius": ".7em", "background": "#3c38ab", "color": "#fff", "fontWeight": "600"} as CSSProperties}>
                        Mon
                      </span>
                      <span style={{"flex": "1", "textAlign": "center", "padding": ".5em 0", "borderRadius": ".7em", "background": "#f0f0f6"} as CSSProperties}>
                        Tue
                      </span>
                      <span style={{"flex": "1", "textAlign": "center", "padding": ".5em 0", "borderRadius": ".7em", "background": "#3c38ab", "color": "#fff", "fontWeight": "600"} as CSSProperties}>
                        Wed
                      </span>
                      <span style={{"flex": "1", "textAlign": "center", "padding": ".5em 0", "borderRadius": ".7em", "background": "#f0f0f6"} as CSSProperties}>
                        Thu
                      </span>
                      <span style={{"flex": "1", "textAlign": "center", "padding": ".5em 0", "borderRadius": ".7em", "background": "#f0f0f6"} as CSSProperties}>
                        Fri
                      </span>
                    </div>
                  </div>
                  <div className="crd p2" style={{"--i": "1", "left": "4.4em", "top": "11.8em", "width": "18em", "background": "var(--soft)"} as CSSProperties}>
                    <b>
                      Common Entrance
                    </b>
                    <p style={{"marginBottom": "0"} as CSSProperties}>
                      1 hour a day · 2 weeks
                    </p>
                  </div>
                  <div className="crd p2" style={{"--i": "2", "left": "2.4em", "top": "18em", "padding": ".7em 1.2em"} as CSSProperties}>
                    ✓ Booking approved
                  </div>
                </div>
              </div>
              <button aria-controls="f2" aria-expanded="false" className="grab">
                <span aria-hidden="true" className="no">
                  03
                </span>
                <span className="vt">
                  Easy booking
                </span>
              </button>
              <div className="inf" id="f2">
                <h3>
                  Easy booking
                </h3>
                <p>
                  Choose the subject, days, hours and number of weeks. Your tutor confirms the request.
                </p>
                <div>
                  <a href="/signup">
                    Find a tutor
                    <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.400" viewBox="0 0 24 24">
                      <path d="M4 12h15M13 6l6 6-6 6">
                      </path>
                    </svg>
                  </a>
                </div>
              </div>
            </li>
            <li className="strip" style={{"--n": "3"} as CSSProperties}>
              <div aria-hidden="true" className="sc">
                <div className="art">
                  <div className="crd p2" style={{"left": "2.4em", "top": "3.2em", "width": "19.2em"} as CSSProperties}>
                    <b>
                      Cost estimate
                    </b>
                    <div style={{"marginTop": ".5em", "color": "var(--muted)"} as CSSProperties}>
                      <div style={{"display": "flex", "justifyContent": "space-between", "padding": ".38em 0"} as CSSProperties}>
                        <span>
                          Session 1
                        </span>
                        <span style={{"fontVariantNumeric": "tabular-nums"} as CSSProperties}>
                          ₦3,500.00
                        </span>
                      </div>
                      <div style={{"display": "flex", "justifyContent": "space-between", "padding": ".38em 0"} as CSSProperties}>
                        <span>
                          Session 2
                        </span>
                        <span style={{"fontVariantNumeric": "tabular-nums"} as CSSProperties}>
                          ₦3,500.00
                        </span>
                      </div>
                      <div style={{"display": "flex", "justifyContent": "space-between", "padding": ".38em 0"} as CSSProperties}>
                        <span>
                          Finder’s fee
                        </span>
                        <span style={{"fontVariantNumeric": "tabular-nums"} as CSSProperties}>
                          ₦500.00
                        </span>
                      </div>
                      <div style={{"display": "flex", "justifyContent": "space-between", "padding": ".38em 0"} as CSSProperties}>
                        <span>
                          VAT (7.5%)
                        </span>
                        <span style={{"fontVariantNumeric": "tabular-nums"} as CSSProperties}>
                          ₦37.50
                        </span>
                      </div>
                    </div>
                    <div style={{"display": "flex", "justifyContent": "space-between", "padding": ".38em 0", "borderTop": "1px solid #dcdbe8", "marginTop": ".4em", "paddingTop": ".7em"} as CSSProperties}>
                      <span>
                        <b>
                          Total
                        </b>
                      </span>
                      <span style={{"fontVariantNumeric": "tabular-nums"} as CSSProperties}>
                        <b>
                          ₦7,537.50
                        </b>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <button aria-controls="f3" aria-expanded="false" className="grab">
                <span aria-hidden="true" className="no">
                  04
                </span>
                <span className="vt">
                  Clear costs
                </span>
              </button>
              <div className="inf" id="f3">
                <h3>
                  Clear costs
                </h3>
                <p>
                  The tutor’s fee, finder’s fee and VAT are itemised before you pay. Nothing is added after.
                </p>
                <div>
                  <a href="/signup">
                    Find a tutor
                    <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.400" viewBox="0 0 24 24">
                      <path d="M4 12h15M13 6l6 6-6 6">
                      </path>
                    </svg>
                  </a>
                </div>
              </div>
            </li>
            <li className="strip" style={{"--n": "4"} as CSSProperties}>
              <div aria-hidden="true" className="sc">
                <div className="art">
                  <div className="rm p2" style={{"--i": "0", "left": "2.5em", "top": "3.4em"} as CSSProperties}>
                    <span style={{"width": "2.2em", "height": "2.2em", "borderRadius": "50%", "display": "grid", "placeItems": "center", "flex": "none", "background": "#3c38ab", "color": "#fff", "fontWeight": "600"} as CSSProperties}>
                      1
                    </span>
                    <b>
                      Student pays
                      <br />
                      <span style={{"fontWeight": "500", "color": "var(--muted)", "fontSize": ".9em"} as CSSProperties}>
                        When booking
                      </span>
                    </b>
                  </div>
                  <div className="rm p2" style={{"--i": "1", "left": "2.5em", "top": "8.6em"} as CSSProperties}>
                    <span style={{"width": "2.2em", "height": "2.2em", "borderRadius": "50%", "display": "grid", "placeItems": "center", "flex": "none", "background": "#ffd166", "color": "#1b1a3a", "fontWeight": "600"} as CSSProperties}>
                      2
                    </span>
                    <b>
                      Held securely
                      <br />
                      <span style={{"fontWeight": "500", "color": "var(--muted)", "fontSize": ".9em"} as CSSProperties}>
                        Until the lesson ends
                      </span>
                    </b>
                  </div>
                  <div className="rm p2" style={{"--i": "2", "left": "2.5em", "top": "13.8em"} as CSSProperties}>
                    <span style={{"width": "2.2em", "height": "2.2em", "borderRadius": "50%", "display": "grid", "placeItems": "center", "flex": "none", "background": "#0f8a5f", "color": "#fff", "fontWeight": "600"} as CSSProperties}>
                      3
                    </span>
                    <b>
                      Tutor is paid
                      <br />
                      <span style={{"fontWeight": "500", "color": "var(--muted)", "fontSize": ".9em"} as CSSProperties}>
                        After completion
                      </span>
                    </b>
                  </div>
                </div>
              </div>
              <button aria-controls="f4" aria-expanded="false" className="grab">
                <span aria-hidden="true" className="no">
                  05
                </span>
                <span className="vt">
                  Protected payments
                </span>
              </button>
              <div className="inf" id="f4">
                <h3>
                  Protected payments
                </h3>
                <p>
                  You pay upfront to confirm. Your tutor is paid only once the session is completed.
                </p>
                <div>
                  <a href="/signup">
                    Find a tutor
                    <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.400" viewBox="0 0 24 24">
                      <path d="M4 12h15M13 6l6 6-6 6">
                      </path>
                    </svg>
                  </a>
                </div>
              </div>
            </li>
            <li className="strip" style={{"--n": "5"} as CSSProperties}>
              <div aria-hidden="true" className="sc">
                <div className="art">
                  <div className="crd p2" style={{"left": "2.4em", "top": "3.2em", "width": "19em"} as CSSProperties}>
                    <b>
                      8 sessions booked
                    </b>
                    <div style={{"display": "flex", "alignItems": "center", "justifyContent": "space-between", "padding": ".5em 0"} as CSSProperties}>
                      <span>
                        Session 1
                      </span>
                      <span style={{"padding": ".15em .8em", "borderRadius": "9em", "fontSize": ".88em", "background": "#dff6ea", "color": "#0b6b47"} as CSSProperties}>
                        Done
                      </span>
                    </div>
                    <div style={{"display": "flex", "alignItems": "center", "justifyContent": "space-between", "padding": ".5em 0", "borderTop": "1px solid #ececf4"} as CSSProperties}>
                      <span>
                        Session 2
                      </span>
                      <span style={{"padding": ".15em .8em", "borderRadius": "9em", "fontSize": ".88em", "background": "#dff6ea", "color": "#0b6b47"} as CSSProperties}>
                        Done
                      </span>
                    </div>
                    <div style={{"display": "flex", "alignItems": "center", "justifyContent": "space-between", "padding": ".5em 0", "borderTop": "1px solid #ececf4"} as CSSProperties}>
                      <span>
                        Session 3
                      </span>
                      <span style={{"padding": ".15em .8em", "borderRadius": "9em", "fontSize": ".88em", "background": "#e2e7ff", "color": "#2f3fb8"} as CSSProperties}>
                        Next
                      </span>
                    </div>
                    <div style={{"display": "flex", "alignItems": "center", "justifyContent": "space-between", "padding": ".5em 0", "borderTop": "1px solid #ececf4"} as CSSProperties}>
                      <span>
                        Session 4
                      </span>
                      <span style={{"padding": ".15em .8em", "borderRadius": "9em", "fontSize": ".88em", "background": "#ececf2", "color": "#4d4c68"} as CSSProperties}>
                        Scheduled
                      </span>
                    </div>
                  </div>
                  <div className="crd p2" style={{"--i": "1", "left": "6.4em", "top": "17.6em", "padding": ".7em 1.2em", "background": "var(--soft)"} as CSSProperties}>
                    Next session: Monday, 5 PM
                  </div>
                </div>
              </div>
              <button aria-controls="f5" aria-expanded="false" className="grab">
                <span aria-hidden="true" className="no">
                  06
                </span>
                <span className="vt">
                  Every session tracked
                </span>
              </button>
              <div className="inf" id="f5">
                <h3>
                  Every session tracked
                </h3>
                <p>
                  See what’s requested, approved, ongoing and completed. Reschedule in the app if plans change.
                </p>
                <div>
                  <a href="/signup">
                    Find a tutor
                    <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.400" viewBox="0 0 24 24">
                      <path d="M4 12h15M13 6l6 6-6 6">
                      </path>
                    </svg>
                  </a>
                </div>
              </div>
            </li>
            <li className="strip" style={{"--n": "6"} as CSSProperties}>
              <div aria-hidden="true" className="sc">
                <div className="art">
                  <div className="bub p2" style={{"right": "2em", "top": "3.4em", "background": "#3c38ab", "color": "#fff"} as CSSProperties}>
                    Which day works for you?
                  </div>
                  <div className="bub p2" style={{"--i": "1", "left": "2em", "top": "7.4em", "background": "var(--soft)"} as CSSProperties}>
                    Wednesdays at 10 AM
                  </div>
                  <div className="crd p2" style={{"--i": "2", "left": "3em", "top": "12em", "width": "18em"} as CSSProperties}>
                    <b>
                      Shared resources
                    </b>
                    <div style={{"display": "flex", "alignItems": "center", "gap": ".6em", "marginTop": ".6em", "color": "#3c38ab"} as CSSProperties}>
                      <svg fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" style={{"width": "1.2em", "flex": "none"} as CSSProperties} viewBox="0 0 24 24">
                        <path d="m5 12.500 4.500 4.500L19 7.500">
                        </path>
                      </svg>
                      <span style={{"color": "var(--ink)"} as CSSProperties}>
                        Fractions explained · Video
                      </span>
                    </div>
                    <div style={{"display": "flex", "alignItems": "center", "gap": ".6em", "marginTop": ".6em", "color": "#3c38ab"} as CSSProperties}>
                      <svg fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" style={{"width": "1.2em", "flex": "none"} as CSSProperties} viewBox="0 0 24 24">
                        <path d="m5 12.500 4.500 4.500L19 7.500">
                        </path>
                      </svg>
                      <span style={{"color": "var(--ink)"} as CSSProperties}>
                        Practice paper 3 · PDF
                      </span>
                    </div>
                    <div style={{"display": "flex", "alignItems": "center", "gap": ".6em", "marginTop": ".6em", "color": "#3c38ab"} as CSSProperties}>
                      <svg fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" style={{"width": "1.2em", "flex": "none"} as CSSProperties} viewBox="0 0 24 24">
                        <path d="m5 12.500 4.500 4.500L19 7.500">
                        </path>
                      </svg>
                      <span style={{"color": "var(--ink)"} as CSSProperties}>
                        Times tables quiz · Link
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <button aria-controls="f6" aria-expanded="false" className="grab">
                <span aria-hidden="true" className="no">
                  07
                </span>
                <span className="vt">
                  Chat and resources
                </span>
              </button>
              <div className="inf" id="f6">
                <h3>
                  Chat and resources
                </h3>
                <p>
                  Message your tutor directly, and keep going with the videos, links and PDFs they share.
                </p>
                <div>
                  <a href="/signup">
                    Find a tutor
                    <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.400" viewBox="0 0 24 24">
                      <path d="M4 12h15M13 6l6 6-6 6">
                      </path>
                    </svg>
                  </a>
                </div>
              </div>
            </li>
            <li className="strip" style={{"--n": "7"} as CSSProperties}>
              <div aria-hidden="true" className="sc">
                <div className="art">
                  <div className="crd p2" style={{"left": "2.4em", "top": "3.2em", "width": "19em"} as CSSProperties}>
                    <small style={{"color": "#5551c9", "fontSize": ".86em", "fontWeight": "600"} as CSSProperties}>
                      New booking request
                    </small>
                    <b style={{"display": "block", "fontSize": "1.2em", "margin": ".1em 0 .3em"} as CSSProperties}>
                      David Lawal
                    </b>
                    Entrance Exams · 2 weeks
                    <div className="ans">
                      <span>
                        Accept
                      </span>
                      <span>
                        Decline
                      </span>
                    </div>
                  </div>
                  <div className="crd p2" style={{"--i": "1", "left": "5em", "top": "14.4em", "width": "17em", "background": "var(--soft)"} as CSSProperties}>
                    Session fee
                    <b style={{"display": "block", "fontSize": "1.5em"} as CSSProperties}>
                      ₦3,500.00
                    </b>
                    Paid after the session
                  </div>
                </div>
              </div>
              <button aria-controls="f7" aria-expanded="false" className="grab">
                <span aria-hidden="true" className="no">
                  08
                </span>
                <span className="vt">
                  Teach on SPnovate
                </span>
              </button>
              <div className="inf" id="f7">
                <h3>
                  Teach on SPnovate
                </h3>
                <p>
                  Set your subjects, rates and hours, choose your bookings, and get paid after every completed session.
                </p>
                <div>
                  <em>
                    For tutors
                  </em>
                  <a href="/signup">
                    Become a tutor
                    <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.400" viewBox="0 0 24 24">
                      <path d="M4 12h15M13 6l6 6-6 6">
                      </path>
                    </svg>
                  </a>
                </div>
              </div>
            </li>
          </ul>
        </div>
        <div className="kit" id="kit">
          <p className="pillt">
            The complete toolkit
          </p>
          <h3>
            Everything else, built in.
          </h3>
          <p className="lead">
            For students and tutors, on web and mobile.
          </p>
          <div className="kits" id="kits">
            <div className="kitc" style={{"--n": "0"} as CSSProperties}>
              <h4>
                <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
                  <circle cx="10.500" cy="10.500" fill="currentColor" opacity=".4" r="8.500">
                  </circle>
                  <path d="m17.200 17.200 3.900 3.900" stroke="currentColor" strokeLinecap="round" strokeWidth="3.200">
                  </path>
                  <path d="M7 10.500A3.500 3.500 0 0 1 10.500 7" stroke="currentColor" strokeLinecap="round" strokeWidth="1.800">
                  </path>
                </svg>
                Finding a tutor
              </h4>
              <ul>
                <li>
                  Filter by subject and field
                </li>
                <li>
                  Tutors near you first
                </li>
                <li>
                  Ratings and testimonials
                </li>
                <li>
                  Qualifications on every profile
                </li>
                <li>
                  Hourly fee shown upfront
                </li>
                <li>
                  Tutors’ available days
                </li>
              </ul>
            </div>
            <div className="kitc" style={{"--n": "1"} as CSSProperties}>
              <h4>
                <svg aria-hidden="true" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17 4H16.25V6C16.25 6.41 15.91 6.75 15.5 6.75C15.09 6.75 14.75 6.41 14.75 6V4H9.25V6C9.25 6.41 8.91 6.75 8.5 6.75C8.09 6.75 7.75 6.41 7.75 6V4H7C4.8 4 3 5.8 3 8V18C3 20.2 4.8 22 7 22H17C19.2 22 21 20.2 21 18V8C21 5.8 19.2 4 17 4Z" opacity=".4">
                  </path>
                  <path d="M16.25 2C16.25 1.59 15.91 1.25 15.5 1.25C15.09 1.25 14.75 1.59 14.75 2V4H16.25V2Z">
                  </path>
                  <path d="M9.25 2C9.25 1.59 8.91 1.25 8.5 1.25C8.09 1.25 7.75 1.59 7.75 2V4H9.25V2Z">
                  </path>
                  <path d="M14.5502 13.27C13.5102 13.68 12.6802 14.51 12.2702 15.55C12.1702 15.8 11.8202 15.8 11.7302 15.55C11.3202 14.51 10.4902 13.68 9.4502 13.27C9.2002 13.17 9.2002 12.82 9.4502 12.73C10.4902 12.32 11.3202 11.49 11.7302 10.45C11.8302 10.2 12.1802 10.2 12.2702 10.45C12.6802 11.49 13.5102 12.32 14.5502 12.73C14.8002 12.83 14.8002 13.18 14.5502 13.27Z">
                  </path>
                </svg>
                Booking and lessons
              </h4>
              <ul>
                <li>
                  Pick days, hours and weeks
                </li>
                <li>
                  Join your session online
                </li>
                <li>
                  Reschedule in the app
                </li>
                <li>
                  Cancel with 24 hours’ notice
                </li>
                <li>
                  Session timeline
                </li>
                <li>
                  Rate your tutor afterwards
                </li>
              </ul>
            </div>
            <div className="kitc" style={{"--n": "2"} as CSSProperties}>
              <h4>
                <svg aria-hidden="true" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M22 10.5V16.5C22 18.7 20.2 20.5 18 20.5H6C3.8 20.5 2 18.7 2 16.5V10.5H22Z" opacity=".4">
                  </path>
                  <path d="M22 7.500V10.500H2V7.500C2 5.300 3.800 3.500 6 3.500H18C20.200 3.500 22 5.300 22 7.500Z">
                  </path>
                  <path d="M9 17.250H6C5.590 17.250 5.250 16.910 5.250 16.500C5.250 16.090 5.590 15.750 6 15.750H9C9.410 15.750 9.750 16.090 9.750 16.500C9.750 16.910 9.410 17.250 9 17.250Z">
                  </path>
                </svg>
                Payments
              </h4>
              <ul>
                <li>
                  Itemised cost estimate
                </li>
                <li>
                  Card or bank transfer
                </li>
                <li>
                  Held until the session is done
                </li>
                <li>
                  Lower finder’s fee for more tutors
                </li>
                <li>
                  Receipts by email
                </li>
                <li>
                  Full transaction history
                </li>
              </ul>
            </div>
            <div className="kitc" style={{"--n": "3"} as CSSProperties}>
              <h4>
                <svg aria-hidden="true" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M21.08 8.58003V15.42C21.08 16.54 20.48 17.58 19.51 18.15L13.57 21.58C12.6 22.14 11.4 22.14 10.42 21.58L4.47997 18.15C3.50997 17.59 2.90997 16.55 2.90997 15.42V8.58003C2.90997 7.46003 3.50997 6.41999 4.47997 5.84999L10.42 2.42C11.39 1.86 12.59 1.86 13.57 2.42L19.51 5.84999C20.48 6.41999 21.08 7.45003 21.08 8.58003Z" opacity=".4">
                  </path>
                  <path d="M12 11.9998C13.2868 11.9998 14.33 10.9566 14.33 9.6698C14.33 8.38298 13.2868 7.33984 12 7.33984C10.7132 7.33984 9.66998 8.38298 9.66998 9.6698C9.66998 10.9566 10.7132 11.9998 12 11.9998Z">
                  </path>
                  <path d="M14.68 16.6594C15.49 16.6594 15.96 15.7594 15.51 15.0894C14.83 14.0794 13.51 13.3994 12 13.3994C10.49 13.3994 9.16998 14.0794 8.48998 15.0894C8.03998 15.7594 8.50998 16.6594 9.31998 16.6594H14.68Z">
                  </path>
                </svg>
                For tutors
              </h4>
              <ul>
                <li>
                  Your own subjects and rates
                </li>
                <li>
                  Accept or decline requests
                </li>
                <li>
                  Share videos, links and PDFs
                </li>
                <li>
                  Earnings and session fees
                </li>
                <li>
                  Student messages
                </li>
                <li>
                  Identity verification
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
