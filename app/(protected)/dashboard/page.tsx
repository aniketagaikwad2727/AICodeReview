import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ThemeToggle } from "@/components/ui/theme-toggle";

const FREE_LIMIT = 5;

const statusStyles: Record<string, string> = {
  pending: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400",
  processing: "bg-blue-500/15 text-blue-700 dark:text-blue-400",
  reviewed: "bg-green-500/15 text-green-700 dark:text-green-400",
  rate_limited: "bg-red-500/15 text-red-700 dark:text-red-400",
};

async function getOverview(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { plan: true, githubInstallation: { select: { installationId: true } } },
  });

  const isPro = user?.plan === "pro";
  const installationId = user?.githubInstallation?.installationId;

  // No GitHub App yet: return early so we never query without a filter.
  if (installationId === undefined) {
    return { isPro, connected: false, repos: 0, pullRequests: 0, used: 0, recent: [] };
  }

  const now = new Date();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

  const [repos, pullRequests, used, recent] = await Promise.all([
    prisma.repoSync.count({ where: { installationId, status: "synced" } }),
    prisma.pullRequest.count({ where: { installationId } }),
    prisma.pullRequest.count({ where: { installationId, reviewedAt: { gte: monthStart } } }),
    prisma.pullRequest.findMany({
      where: { installationId },
      orderBy: { updatedAt: "desc" },
      take: 5,
      select: { id: true, title: true, repoFullName: true, prNumber: true, status: true },
    }),
  ]);

  return { isPro, connected: true, repos, pullRequests, used, recent };
}

const steps = [
  { title: "Install the GitHub App", text: "Give access to the repositories you want reviewed." },
  { title: "Open a pull request", text: "A review starts automatically." },
  { title: "Read the review", text: "Find it on GitHub and in your dashboard." },
];

const card = "rounded-lg border border-border bg-card p-5";

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  const data = await getOverview(session.user.id);
  const stats = [
    { label: "Synced repositories", value: data.repos },
    { label: "Pull requests", value: data.pullRequests },
    { label: "Reviews this month", value: data.isPro ? data.used : `${data.used} / ${FREE_LIMIT}` },
  ];
  const usage = Math.min(100, (data.used / FREE_LIMIT) * 100);

  return (
    <div className="w-full space-y-6 p-6 lg:p-8">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Overview</h1>
          <p className="mt-1 text-sm text-muted-foreground">Your code review activity at a glance.</p>
        </div>
        <ThemeToggle />
      </header>

      {!data.connected && (
        <p className="rounded-lg border border-border bg-muted px-4 py-3 text-sm">
          GitHub App is not connected yet. Open <strong>GitHub App</strong> in the sidebar to install it.
        </p>
      )}

      <section className="grid gap-4 md:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className={card}>
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            <p className="mt-2 text-3xl font-bold">{stat.value}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <div className={`${card} xl:col-span-2`}>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Recent reviews</h2>
            <Link href="/dashboard/pull-requests" className="text-sm text-muted-foreground hover:text-foreground">
              View all
            </Link>
          </div>
          {data.recent.length === 0 ? (
            <p className="mt-4 rounded-lg border border-dashed border-border px-4 py-12 text-center text-sm text-muted-foreground">
              No reviews yet. Open a pull request on a connected repository.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {data.recent.map((review) => (
                <li key={review.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <Link href={`/dashboard/pull-requests/${review.id}`} className="block truncate text-sm font-medium hover:underline">
                      {review.title}
                    </Link>
                    <p className="text-xs text-muted-foreground">{review.repoFullName} #{review.prNumber}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs capitalize ${statusStyles[review.status] ?? "bg-muted"}`}>
                    {review.status.replace("_", " ")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-4">
          <div className={card}>
            <h2 className="font-semibold">{data.isPro ? "Pro plan" : "Free plan usage"}</h2>
            {data.isPro ? (
              <p className="mt-2 text-sm text-muted-foreground">Unlimited reviews. {data.used} this month.</p>
            ) : (
              <>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full bg-primary" style={{ width: `${usage}%` }} />
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {data.used} of {FREE_LIMIT} reviews used
                </p>
                <Link href="/dashboard/settings" className="mt-4 block rounded-lg bg-primary py-2 text-center text-sm font-semibold text-primary-foreground hover:opacity-90">
                  Upgrade to Pro
                </Link>
              </>
            )}
          </div>

          <div className={card}>
            <h2 className="font-semibold">Getting started</h2>
            <ol className="mt-4 space-y-4">
              {steps.map((step, i) => (
                <li key={step.title} className="flex gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-muted text-xs font-bold">{i + 1}</span>
                  <div>
                    <p className="text-sm font-medium">{step.title}</p>
                    <p className="text-xs text-muted-foreground">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
}