"use client";
import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { Mail, Phone, MapPin, Clock } from "lucide-react";
export default function ContactPage() {
  const [busy, setBusy] = useState(false);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setBusy(true);
    setTimeout(() => { setBusy(false); (e.target as HTMLFormElement).reset(); toast.success("Message sent. We reply within one working day."); }, 600);
  };
  return (
    <div className="wrap py-14">
      <p className="font-mono text-xs text-teal">Contact</p>
      <h1 className="mt-2 font-display text-4xl font-medium tracking-tight md:text-5xl">Talk to PixelMart</h1>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-ink2">Questions about an order, a seller application, or a product that will not download — write to us here.</p>
      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.3fr]">
        <ul className="space-y-6">
          {[{ Icon: Mail, t: "Email", d: "support@pixelmart.example" }, { Icon: Phone, t: "Phone", d: "+880 1700-000000" }, { Icon: MapPin, t: "Based in", d: "Cox's Bazar, Bangladesh" }, { Icon: Clock, t: "Support hours", d: "Saturday–Thursday, 9am–6pm (GMT+6)" }].map(({ Icon, t, d }) => (
            <li key={t} className="flex gap-4 border-b border-line pb-6"><Icon size={20} strokeWidth={1.5} className="mt-0.5 text-teal" /><span><span className="block font-display text-lg font-medium">{t}</span><span className="text-sm text-ink2">{d}</span></span></li>
          ))}
        </ul>
        <form onSubmit={submit} className="card space-y-5 p-7">
          <div className="grid gap-5 sm:grid-cols-2">
            <div><label className="lbl" htmlFor="name">Your name</label><input id="name" required className="field" placeholder="Full name" /></div>
            <div><label className="lbl" htmlFor="email">Email</label><input id="email" type="email" required className="field" placeholder="you@example.com" /></div>
          </div>
          <div><label className="lbl" htmlFor="subject">Subject</label>
            <select id="subject" className="field"><option>Order or download help</option><option>Seller application</option><option>Product question</option><option>Report a product or review</option><option>Something else</option></select></div>
          <div><label className="lbl" htmlFor="message">Message</label><textarea id="message" required minLength={10} rows={6} className="field" placeholder="Include your order ID if this is about a purchase." /></div>
          <button disabled={busy} className="btn btn-primary !px-7">{busy ? "Sending…" : "Send message"}</button>
        </form>
      </div>
    </div>
  );
}
