"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import { gmailComposeUrl } from "@/lib/contact";
import { ArrowUpRightIcon, CheckIcon, SendIcon } from "../Icons";
import { Overlay } from "../search/Overlay";

const TOPICS = ["General", "A product", "Search and stylist", "Website issue", "Partnership"] as const;
const RATINGS = ["Poor", "Fair", "Good", "Great", "Loved it"] as const;
const MAX = 1000;

type Errors = Partial<Record<"name" | "email" | "message" | "page", string>>;

/** The two support cards: Contact opens Gmail, Feedback opens the form. */
export function ContactCards({ email }: { email: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="mx-auto mt-16 grid max-w-5xl gap-5 md:mt-24 md:grid-cols-2 md:gap-6">
        <Card
          title="Contact our team"
          body={
            <>
              Need help or have a question? Get in touch with our team at{" "}
              <span className="text-ink">{email}</span>.
            </>
          }
        >
          <a
            href={gmailComposeUrl("Question for the Maison team")}
            target="_blank"
            rel="noopener noreferrer"
            className="btn w-full"
          >
            Contact us <ArrowUpRightIcon />
          </a>
        </Card>
        <Card
          title="Leave feedback"
          body="Your feedback matters to us. Share your ideas to help us improve the edit and the site."
        >
          <button type="button" onClick={() => setOpen(true)} className="btn w-full">
            Share feedback
          </button>
        </Card>
      </div>

      <Overlay
        open={open}
        onClose={() => setOpen(false)}
        title="Share your feedback"
        subtitle="It takes a minute. Every message is read by an editor."
      >
        <FeedbackForm onDone={() => setOpen(false)} />
      </Overlay>
    </>
  );
}

function Card({ title, body, children }: { title: string; body: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center bg-paper-deep px-6 py-12 text-center md:px-12 md:py-14">
      <h2 className="t-h2">{title}</h2>
      <p className="mt-4 max-w-[40ch] leading-relaxed text-stone">{body}</p>
      <div className="mt-8 w-full max-w-sm">{children}</div>
    </div>
  );
}

function FeedbackForm({ onDone }: { onDone: () => void }) {
  const id = useId();
  const [name, setName] = useState("");
  const [mail, setMail] = useState("");
  const [topic, setTopic] = useState<(typeof TOPICS)[number]>("General");
  const [rating, setRating] = useState<(typeof RATINGS)[number] | null>(null);
  const [message, setMessage] = useState("");
  const [page, setPage] = useState("");
  const [reply, setReply] = useState(true);
  const [errors, setErrors] = useState<Errors>({});
  const [sentUrl, setSentUrl] = useState<string | null>(null);

  const validate = (): Errors => {
    const e: Errors = {};
    if (!name.trim()) e.name = "Please tell us your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.trim())) e.email = "Please enter a valid email address.";
    if (message.trim().length < 10) e.message = "Please write at least a sentence (10 characters).";
    if (page.trim() && !/^https?:\/\/\S+$/i.test(page.trim())) e.page = "Paste a full link, starting with https://";
    return e;
  };

  const submit = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      ev.currentTarget.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }
    const details = [
      `Name: ${name.trim()}`,
      `Email: ${mail.trim()}`,
      `Topic: ${topic}`,
      `Visit: ${rating ?? "Not rated"}`,
      ...(page.trim() ? [`Page: ${page.trim()}`] : []),
      `Reply wanted: ${reply ? "Yes" : "No"}`,
    ];
    const body = `${details.join("\n")}\n\n${message.trim()}`;
    const url = gmailComposeUrl(`Feedback: ${topic}`, body);
    window.open(url, "_blank", "noopener,noreferrer");
    setSentUrl(url);
  };

  if (sentUrl) {
    return (
      <div className="flex flex-col items-center px-6 py-14 text-center" aria-live="polite">
        <span className="grid size-14 place-items-center bg-ink text-xl text-paper">
          <CheckIcon />
        </span>
        <p className="t-h2 mt-6">Thank you, {name.trim().split(" ")[0]}</p>
        <p className="mt-3 max-w-[44ch] leading-relaxed text-ink-soft">
          Your feedback is ready in Gmail, written out in a new tab. Press send there and it comes straight to our
          editors.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href={sentUrl} target="_blank" rel="noopener noreferrer" className="btn-outline">
            Open Gmail again <ArrowUpRightIcon />
          </a>
          <button type="button" onClick={onDone} className="btn">
            Done
          </button>
        </div>
      </div>
    );
  }

  const field = "mt-2 w-full border bg-paper px-4 py-3 text-[0.9375rem] outline-none transition-colors focus:border-ink";
  const border = (k: keyof Errors) => (errors[k] ? "border-red-700" : "border-rule hover:border-stone");
  const error = (k: keyof Errors) =>
    errors[k] ? (
      <p id={`${id}-${k}-err`} className="mt-2 text-sm text-red-700">
        {errors[k]}
      </p>
    ) : null;
  const a11y = (k: keyof Errors) => ({
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `${id}-${k}-err` : undefined,
  });

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-col">
      <div className="min-h-0 space-y-7 overflow-y-auto px-6 py-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="t-label">Your name</span>
            <input
              data-autofocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              className={`${field} ${border("name")}`}
              {...a11y("name")}
            />
            {error("name")}
          </label>
          <label className="block">
            <span className="t-label">Email</span>
            <input
              type="email"
              value={mail}
              onChange={(e) => setMail(e.target.value)}
              autoComplete="email"
              className={`${field} ${border("email")}`}
              {...a11y("email")}
            />
            {error("email")}
          </label>
        </div>

        <fieldset>
          <legend className="t-label">What is it about?</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {TOPICS.map((t) => (
              <Choice key={t} name={`${id}-topic`} checked={topic === t} onChange={() => setTopic(t)}>
                {t}
              </Choice>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="t-label">
            How was your visit? <span className="normal-case tracking-normal text-stone">(optional)</span>
          </legend>
          <div className="mt-3 grid grid-cols-5 border border-rule">
            {RATINGS.map((r, i) => (
              <label
                key={r}
                className={`cursor-pointer px-1 py-3 text-center text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ink ${
                  i > 0 ? "border-l border-rule" : ""
                } ${rating === r ? "bg-ink text-paper" : "hover:bg-paper-deep"}`}
              >
                <input
                  type="radio"
                  name={`${id}-rating`}
                  className="sr-only"
                  checked={rating === r}
                  onChange={() => setRating(r)}
                />
                {r}
              </label>
            ))}
          </div>
        </fieldset>

        <label className="block">
          <span className="flex items-baseline justify-between">
            <span className="t-label">Your message</span>
            <span className={`text-xs ${message.length > MAX * 0.9 ? "text-ink" : "text-stone"}`}>
              {message.length} / {MAX}
            </span>
          </span>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value.slice(0, MAX))}
            rows={5}
            placeholder="What did you like, what was missing, what should we change?"
            className={`${field} ${border("message")} resize-y placeholder:text-stone/70`}
            {...a11y("message")}
          />
          {error("message")}
        </label>

        <label className="block">
          <span className="t-label">
            Link to a page <span className="normal-case tracking-normal text-stone">(optional)</span>
          </span>
          <input
            type="url"
            value={page}
            onChange={(e) => setPage(e.target.value)}
            placeholder="https://"
            className={`${field} ${border("page")} placeholder:text-stone/70`}
            {...a11y("page")}
          />
          {error("page")}
        </label>

        <label className="flex cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" checked={reply} onChange={(e) => setReply(e.target.checked)} className="size-4 accent-ink" />
          Reply to me by email
        </label>
      </div>

      <div className="flex flex-col-reverse items-stretch gap-3 border-t border-rule px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-relaxed text-stone">Sending opens Gmail with your feedback written out.</p>
        <button type="submit" className="btn">
          Send feedback <SendIcon />
        </button>
      </div>
    </form>
  );
}

function Choice({
  name,
  checked,
  onChange,
  children,
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
}) {
  return (
    <label
      className={`cursor-pointer border px-4 py-2 text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink ${
        checked ? "border-ink bg-ink text-paper" : "border-rule hover:border-ink"
      }`}
    >
      <input type="radio" name={name} className="sr-only" checked={checked} onChange={onChange} />
      {children}
    </label>
  );
}
