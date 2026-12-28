import { ContactForm } from "@/components/public/ContactForm";
import type { ContactTopic } from "@/config/contactTopics";

export function ContactSection({ initialTopic }: { initialTopic?: ContactTopic }) {
  return <section className="contact2-main" id="contact" aria-labelledby="contact-heading">
    <div className="contact2-intro">
      <span>Contact SPnovate</span>
      <h2 id="contact-heading">Get in touch.</h2>
      <p>Questions about bookings, payments, teaching, or partnerships? Send us a message and the right person will get back to you.</p>
      <p>Looking for quick answers? <a href="#faq">Browse the FAQs</a>.</p>
    </div>
    <ContactForm initialTopic={initialTopic} />
  </section>;
}
