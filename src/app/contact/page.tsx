import { ContactForm } from "@/components/contact-form";
export const metadata = { title: "Contact Us" };
export default function ContactPage() { return <main className="mx-auto max-w-5xl px-5 py-16"><p className="text-xs font-bold uppercase tracking-widest text-sky-700">Contact</p><h1 className="mt-3 text-5xl font-black">Let&apos;s talk.</h1><p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">Questions, feedback, partnerships, or a story you think deserves attention? Send us a message.</p><ContactForm /></main>; }
