import { useState } from "react";
import { Link } from "react-router-dom";
import { SiteHeader } from "../components/SiteHeader.jsx";

const topics = [
  {
    title: "Booking a stay",
    body: "Choose check-in and checkout dates, set the number of guests, then select Reserve. You will not be charged until payment is added. The total is calculated from the nightly price and the number of nights.",
  },
  {
    title: "Cancellations",
    body: "You can cancel a confirmed stay before the check-in date. Cancelled trips stay in your booking history, and those dates become available for other guests.",
  },
  {
    title: "Your account",
    body: "Log in with the email and password you used to sign up. You can update your name, phone, and bio from your profile after signing in.",
  },
  {
    title: "Becoming a host",
    body: "Use Become a host after you log in to create a listing. You can book other places and host your own with the same account.",
  },
];

export function HelpPage() {
  const [open, setOpen] = useState(0);
  return (
    <>
      <SiteHeader />
      <main className="help-page">
        <h1>Hi, how can we help?</h1>
        <p className="muted help-lead">Find answers about bookings, cancellations, and your account.</p>
        <div className="help-list">
          {topics.map((topic, index) => (
            <article key={topic.title} className="help-item">
              <button type="button" aria-expanded={open === index} onClick={() => setOpen(open === index ? -1 : index)}>
                {topic.title}
                <span aria-hidden="true">{open === index ? "–" : "+"}</span>
              </button>
              {open === index && <p>{topic.body}</p>}
            </article>
          ))}
        </div>
        <p className="auth-switch">
          Still need an account? <Link to="/signup">Sign up</Link> or <Link to="/login">log in</Link>.
        </p>
      </main>
    </>
  );
}
