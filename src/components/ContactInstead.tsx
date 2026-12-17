import { contactLinks, REPLY_TIME } from "@/lib/siteContact";
import { Icon, Portrait } from "./ui";
import WrapAfterAt from "./WrapAfterAt";

/** For people who'd rather talk to a person than fill in a form. */
export default function ContactInstead() {
  const links = contactLinks();
  const hasPhone = links.some((link) => link.kind === "phone");
  return (
    <aside aria-labelledby="contact-instead-title" className="rounded-2xl border-2 border-dashed border-field-border p-5 sm:p-6">
      <div className="flex items-center gap-4">
        <span aria-hidden="true" className="flex shrink-0 -space-x-2">
          <Portrait who="nikki" className="h-12 w-12 rounded-full! border-2 border-background" />
          <Portrait who="manna" className="h-12 w-12 rounded-full! border-2 border-background" />
        </span>
        <h3 id="contact-instead-title" className="text-xl font-semibold">
          Rather {hasPhone ? "call or email" : "email"} us instead?
        </h3>
      </div>
      <p className="mt-1 text-base text-muted">
        That’s fine too. Tell us the date and a little about the kids. We reply {REPLY_TIME}.
      </p>
      <ul className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-4">
        {links.map((link) => (
          <li key={link.kind}>
            <a href={link.href} aria-label={`${link.kind === "phone" ? "Call" : "Email"} ${link.label}`} className="inline-flex min-h-12 items-center gap-2 text-lg font-semibold text-primary underline underline-offset-4 hover:text-primary-hover">
              <Icon name={link.kind === "phone" ? "phone" : "mail"} size={22} className="shrink-0" />
              <span>
                {link.kind === "phone" ? "Call " : "Email "}
                <WrapAfterAt text={link.label} />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}
