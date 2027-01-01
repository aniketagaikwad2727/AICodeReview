import Link from "next/link";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import Image from "next/image";

const steps = [
  { title: "Connect GitHub", text: "Sign in and install the GitHub App on the repositories you choose." },
  { title: "Open a pull request", text: "Keep your usual workflow. A review starts in the background." },
  { title: "Read the review", text: "The AI posts its feedback as a comment on the pull request." },
];

const features = [
  { title: "Reviews that run themselves", text: "Starts when a pull request is opened, updated or reopened. There is nothing to click.", wide: true },
  { title: "Codebase context", text: "Sync a repository so reviews can look beyond the diff.", wide: false },
  { title: "Review history", text: "Every pull request, its status and its review in one place.", wide: false },
  { title: "You stay in control", text: "Access comes from a GitHub App installation, limited to the repositories you select.", wide: true },
];

const plans = [
  { name: "Free", tagline: "For trying it out", items: ["5 reviews per month", "Comments on your pull requests", "Review dashboard"], cta: "Start for free", highlight: false },
  { name: "Pro", tagline: "For active projects", items: ["Unlimited reviews", "Comments on your pull requests", "Review dashboard"], cta: "Upgrade to Pro", highlight: true },
];

const faqs = [
  { q: "When does a review run?", a: "When a pull request is opened, reopened or receives new commits." },
  { q: "Do I have to sync my codebase?", a: "No. Syncing is optional. Without it the review is based on the changes in the pull request." },
  { q: "Should I still review code myself?", a: "Yes. AI can miss things or be wrong, so treat it as a first pass." },
];

const primary =
  "inline-flex items-center justify-center bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90";
const secondary =
  "inline-flex items-center justify-center border border-border bg-background px-5 py-3 text-sm font-semibold transition hover:bg-muted";
const card =
  " border border-border bg-card p-6 transition hover:border-primary/50";

function Heading({ title, text }: { title: string; text: string }) {
  return (
    <div className="mx-auto max-w-xl text-center">
      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
      <p className="mt-3 text-muted-foreground">{text}</p>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background font-mono text-foreground">
      <header className="sticky top-0 z-20 border-b border-border/60 bg-background/80 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <Link href="/" className="flex items-center gap-2 font-bold">
            <Image src="/logo2.svg" alt="" width={32} height={32} />
            PR-Reviewer
          </Link>
          <div className="hidden gap-8 text-sm text-muted-foreground md:flex">
            <a href="#how" className="hover:text-foreground">How it works</a>
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#pricing" className="hover:text-foreground">Pricing</a>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/sign-in" className=" bg-foreground px-4 py-2 text-sm font-semibold text-background hover:opacity-90">
              Sign in
            </Link>
          </div>
        </nav>
      </header>

      <main>
        <section className="relative overflow-hidden px-6 pt-20 pb-24 text-center">
          <div className="relative mx-auto max-w-3xl">
            <p className="inline-block border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-medium">
              AI code review for GitHub
            </p>
            <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-6xl sm:leading-[1.15]">
              Ship better code with a{" "}
              <span className="text-primary">second pair of eyes</span>
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground">
              Get an AI review on your pull requests, posted as a comment right on GitHub.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/sign-in" className={primary}>Continue with GitHub</Link>
              <a href="#how" className={secondary}>See how it works</a>
            </div>
          </div>

          <figure className="relative mx-auto mt-16 max-w-3xl overflow-hidden border border-border bg-card text-left">
            <figcaption className="flex items-center gap-2 border-b border-border px-4 py-3 text-xs text-muted-foreground">
              <span className="size-3 bg-muted-foreground/40" />
              <span className="size-3 bg-muted-foreground/40" />
              <span className="size-3 bg-muted-foreground/40" />
              <span className="ml-2">Example review</span>
            </figcaption>
            <pre className="overflow-x-auto py-3 text-[13px] leading-7">
              <code>
                <span className="block bg-red-500/10 px-4">- return user.email</span>
                <span className="block bg-green-500/10 px-4">+ return user?.email ?? null</span>
              </code>
            </pre>
            <div className="m-4 border border-primary/30 bg-primary/5 p-4 text-sm">
              <p className="font-semibold">AI Reviewer</p>
              <p className="mt-1 text-muted-foreground">
                This avoids a crash when the user is missing. Make sure the code calling this function can handle a null value.
              </p>
            </div>
          </figure>
        </section>

        <section id="how" className="scroll-mt-16 border-y border-border bg-muted/40 px-6 py-20">
          <Heading title="How it works" text="Three steps from repository to review." />
          <ol className="mx-auto mt-12 grid max-w-6xl gap-5 md:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.title} className={card}>
                <span className="grid size-10 place-items-center bg-primary/15 font-bold">{i + 1}</span>
                <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="features" className="scroll-mt-16 px-6 py-20">
          <Heading title="Built into your workflow" text="Everything happens around the pull requests you already open." />
          <div className="mx-auto mt-12 grid max-w-6xl gap-5 md:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className={`${card} ${f.wide ? "md:col-span-2" : ""}`}>
                <div className="mb-5 h-1 w-10 bg-primary" />
                <h3 className="text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{f.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="pricing" className="scroll-mt-16 border-y border-border bg-muted/40 px-6 py-20">
          <Heading title="Simple pricing" text="Start free and upgrade when you need more." />
          <div className="mx-auto mt-12 grid max-w-3xl gap-5 md:grid-cols-2">
            {plans.map((plan) => (
              <div key={plan.name} className={`flex flex-col border bg-card p-8 ${plan.highlight ? "border-primary" : "border-border"}`}>
                <h3 className="text-2xl font-bold">{plan.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{plan.tagline}</p>
                <ul className="my-8 space-y-3 text-sm">
                  {plan.items.map((item) => (
                    <li key={item} className="flex gap-3">
                      <span className="text-primary">✓</span>
                      {item}
                    </li>
                  ))}
                </ul>
                <Link href="/sign-in" className={`${plan.highlight ? primary : secondary} mt-auto`}>{plan.cta}</Link>
              </div>
            ))}
          </div>
        </section>

        <section className="px-6 py-20">
          <Heading title="Questions" text="Quick answers before you start." />
          <div className="mx-auto mt-10 max-w-2xl space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className=" border border-border bg-card p-5">
                <summary className="cursor-pointer font-medium">{f.q}</summary>
                <p className="mt-3 text-sm text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="px-6 pb-20">
          <div className="mx-auto max-w-6xl border border-primary/30 bg-card px-6 py-16 text-center">
            <h2 className="text-3xl font-bold tracking-tight">Review your next pull request with AI</h2>
            <Link href="/sign-in" className={`${primary} mt-8`}>Get started free</Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border px-6 py-8 text-center text-sm text-muted-foreground">
        Chai Reviewer · AI code reviews for GitHub
      </footer>
    </div>
  );
}
