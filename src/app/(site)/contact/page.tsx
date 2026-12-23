import type { Metadata } from "next";
import { ContactButton } from "@/components/contact/ContactProvider";
import { UPWORK_PROFILE_URL } from "@/constants/contact";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Imran Chaudhry in Bolingbrook, Illinois, for 3D animation, motion design, and Unreal Engine work.",
};

export default function ContactPage() {
  return (
    <main className="site-wrap py-24" data-motion-root>
      <p className="text-sm tracking-wide">Contact</p>
      <h1 className="mt-3 text-4xl font-medium tracking-tight">Let&apos;s work together</h1>
      <p className="mt-4 max-w-md text-black/75">
        New inquiries go through Upwork so scope, timeline, and contracts stay in one place.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <ContactButton className="inline-flex items-center rounded-full bg-[#121a26] px-6 py-3 text-sm font-medium text-[#f4f6f8]">
          Open contact
        </ContactButton>
        <a
          href={UPWORK_PROFILE_URL}
          className="text-sm underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          View Upwork profile
        </a>
      </div>
    </main>
  );
}
