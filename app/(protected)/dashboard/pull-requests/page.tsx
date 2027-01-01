import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

const statusStyles: Record<string, string> = {
  pending: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400",
  processing: "bg-blue-500/15 text-blue-700 dark:text-blue-400",
  reviewed: "bg-green-500/15 text-green-700 dark:text-green-400",
  rate_limited: "bg-red-500/15 text-red-700 dark:text-red-400",
};

const filters = ["all", "pending", "processing", "reviewed", "rate_limited"];

export default async function PullRequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  const { status } = await searchParams;
  const active = status && filters.includes(status) ? status : "all";

  const installation = await prisma.githubInstallation.findUnique({
    where: { userId: session.user.id },
  });

  const pullRequests = installation
    ? await prisma.pullRequest.findMany({
        where: {
          installationId: installation.installationId,
          ...(active !== "all" && { status: active }),
        },
        orderBy: { updatedAt: "desc" },
        take: 50,
      })
    : [];

  return (
    <div className="w-full space-y-6 p-6 lg:p-8">
      <header>
        <h1 className="text-2xl font-bold">Pull Requests</h1>
        <p className="mt-1 text-sm text-muted-foreground">Your latest 50 pull requests and their AI reviews.</p>
      </header>

      <nav className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <Link
            key={f}
            href={f === "all" ? "/dashboard/pull-requests" : `/dashboard/pull-requests?status=${f}`}
            className={`rounded-full border border-border px-3 py-1.5 text-sm capitalize ${
              active === f ? "bg-primary text-primary-foreground" : "hover:bg-muted"
            }`}
          >
            {f.replace("_", " ")}
          </Link>
        ))}
      </nav>

      {pullRequests.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border px-4 py-16 text-center text-sm text-muted-foreground">
          {installation ? "No pull requests found." : "Install the GitHub App to see your pull requests."}
        </p>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
          {pullRequests.map((pr) => (
            <li key={pr.id}>
              <Link href={`/dashboard/pull-requests/${pr.id}`} className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-muted">
                <div className="min-w-0">
                  <p className="truncate font-medium">{pr.title}</p>
                  <p className="mt-1 truncate text-xs text-muted-foreground">
                    {pr.repoFullName} #{pr.prNumber}
                    {pr.authorLogin && ` · ${pr.authorLogin}`} · updated{" "}
                    {pr.updatedAt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" })}
                  </p>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs capitalize ${statusStyles[pr.status] ?? "bg-muted"}`}>
                  {pr.status.replace("_", " ")}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
