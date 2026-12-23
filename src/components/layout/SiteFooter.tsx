import { ContactButton } from "@/components/contact/ContactProvider";
import { UPWORK_PROFILE_URL } from "@/constants/contact";

export function SiteFooter() {
  return (
    <footer className="site-footer border-t border-black/10">
      <div className="site-wrap flex flex-wrap items-center justify-between gap-3 py-5 text-sm">
        <p>Imran Chaudhry · Bolingbrook, IL, USA</p>
        <div className="flex items-center gap-4">
          <ContactButton className="opacity-80 hover:opacity-100">Contact</ContactButton>
          <a
            href={UPWORK_PROFILE_URL}
            className="opacity-80 hover:opacity-100"
            target="_blank"
            rel="noopener noreferrer"
          >
            Upwork
          </a>
        </div>
      </div>
    </footer>
  );
}
