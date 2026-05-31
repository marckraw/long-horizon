import { currentUser } from "@clerk/nextjs/server";

type AccessState =
  | { mode: "unconfigured" }
  | { mode: "signed-out" }
  | { mode: "allowed"; label: string }
  | { mode: "blocked"; label: string };

const splitEnvList = (value: string | undefined) =>
  value
    ?.split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean) ?? [];

export async function getAccessState(): Promise<AccessState> {
  const clerkConfigured = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY,
  );

  if (!clerkConfigured) {
    return { mode: "unconfigured" };
  }

  const user = await currentUser();

  if (!user) {
    return { mode: "signed-out" };
  }

  const allowedGitHubUsernames = splitEnvList(
    process.env.LONG_HORIZON_ALLOWED_GITHUB_USERNAMES,
  );
  const allowedEmails = splitEnvList(process.env.LONG_HORIZON_ALLOWED_EMAILS);
  const githubAccount = user.externalAccounts.find(
    (account) => account.provider === "github",
  );
  const githubUsername = githubAccount?.username?.toLowerCase();
  const primaryEmail = user.emailAddresses
    .find((email) => email.id === user.primaryEmailAddressId)
    ?.emailAddress.toLowerCase();
  const label = githubUsername ?? primaryEmail ?? user.id;
  const hasAllowList =
    allowedGitHubUsernames.length > 0 || allowedEmails.length > 0;
  const allowed =
    !hasAllowList ||
    Boolean(githubUsername && allowedGitHubUsernames.includes(githubUsername)) ||
    Boolean(primaryEmail && allowedEmails.includes(primaryEmail));

  return allowed ? { mode: "allowed", label } : { mode: "blocked", label };
}
