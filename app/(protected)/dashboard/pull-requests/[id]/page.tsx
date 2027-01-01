import Link from "next/link";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

const statusStyles: Record<string, string> = {
  pending: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400",
  processing: "bg-blue-500/15 text-blue-700 dark:text-blue-400",
  reviewed: "bg-green-500/15 text-green-700 dark:text-green-400",
  rate_limited: "bg-red-500/15 text-red-700 dark:text-red-400",
};

const emptyMessages: Record<string, string> = {
  pending: "This review is waiting to start. Refresh in a moment.",
  processing: "The AI is reviewing this pull request. Refresh in a moment.",
  rate_limited: "This pull request was not reviewed because the review limit was reached.",
};

// Styles for the markdown elements inside the review
const markdownStyles =
  "text-sm leading-7 [&_h1]:mt-6 [&_h1]:text-xl [&_h1]:font-bold [&_h2]:mt-6 [&_h2]:text-lg [&_h2]:font-bold " +
  "[&_h3]:mt-4 [&_h3]:font-semibold [&_p]:my-3 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 " +
  "[&_a]:underline [&_code]:rounded [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[13px] " +
  "[&_pre]:my-4 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-muted [&_pre]:p-4 [&_pre_code]:p-0 " +
  "[&_table]:my-4 [&_table]:block [&_table]:overflow-x-auto [&_th]:border [&_th]:border-border [&_th]:px-3 [&_td]:border [&_td]:border-border [&_td]:px-3";

export default async function PullRequestPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  const { id } = await params;

  const installation = await prisma.githubInstallation.findUnique({
    where: { userId: session.user.id },
  });
  if (!installation) notFound();

  // Filtering by installationId stops users from opening other people's reviews.
  const pr = await prisma.pullRequest.findFirst({
    where: { id, installationId: installation.installationId },
  });
  if (!pr) notFound();

  return (
    <div className="w-full max-w-4xl space-y-6 p-6 lg:p-8">
      <Link href="/dashboard/pull-requests" className="text-sm text-muted-foreground hover:text-foreground">
        ← Back to pull requests
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="break-words text-2xl font-bold">{pr.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {pr.repoFullName} #{pr.prNumber}
            {pr.authorLogin && ` · by ${pr.authorLogin}`} · into {pr.baseBranch} · commit {pr.headSha.slice(0, 7)}
          </p>
          <span className={`mt-3 inline-block rounded-full px-2.5 py-1 text-xs capitalize ${statusStyles[pr.status] ?? "bg-muted"}`}>
            {pr.status.replace("_", " ")}
          </span>
        </div>
        <a
          href={`https://github.com/${pr.repoFullName}/pull/${pr.prNumber}`}
          target="_blank"
          rel="noreferrer"
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
        >
          View on GitHub
        </a>
      </header>

      <section className="rounded-lg border border-border bg-card">
        <h2 className="border-b border-border px-5 py-3 font-semibold">AI review</h2>
        <div className="px-5 py-3">
          {pr.reviewComment ? (
            <div className={markdownStyles}>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{pr.reviewComment}</ReactMarkdown>
            </div>
          ) : (
            <p className="py-10 text-center text-sm text-muted-foreground">
              {emptyMessages[pr.status] ?? "No review is available yet."}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
