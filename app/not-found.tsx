import Link from "next/link";
import Image from "next/image";
import "./landing.css";

export default function NotFound() {
  return (
    <main className="landing notfound2">
      <Link href="/" className="notfound2-logo"><Image src="/landing/img/sp-novate.svg" alt="SPnovate home" width={150} height={48} /></Link>
      <section>
        <span>404 · Page not found</span>
        <h1>Looks like we took a wrong turn.</h1>
        <p>That page isn’t here. Let’s get you back on track.</p>
        <Link href="/">Back to home</Link>
      </section>
    </main>
  );
}
