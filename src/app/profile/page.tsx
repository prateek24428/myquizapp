import { getAuthSession } from "@/lib/nextauth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import ProfileSignOutButton from "@/components/ProfileSignOutButton";
import {
  PageHeader,
  PageShell,
  SecondaryButton,
  SurfaceCard,
} from "@/components/ui/page-chrome";

export const metadata = {
  title: "Profile | MyQuizApp",
};

const ProfilePage = async () => {
  const session = await getAuthSession();

  if (!session?.user) {
    redirect("/");
  }

  const quizCount = await prisma.game.count({
    where: { userId: session.user.id },
  });
  const initials =
    session.user.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] ?? "")
      .join("")
      .toUpperCase() ||
    session.user.email?.[0]?.toUpperCase() ||
    "U";

  return (
    <PageShell maxWidth="2xl">
      <PageHeader
        eyebrow="Account"
        title="Profile"
        action={
          <SecondaryButton asChild>
            <Link href="/dashboard">Back to dashboard</Link>
          </SecondaryButton>
        }
      />

      <SurfaceCard className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
        <Avatar
          size="lg"
          className="size-20 shrink-0 ring-2 ring-violet-500/30"
          role="img"
          aria-label={`Profile avatar for ${session.user.name ?? "user"}`}
        >
          {session.user.image ? (
            <div className="relative size-full">
              <Image
                fill
                src={session.user.image}
                alt=""
                sizes="80px"
                referrerPolicy="no-referrer"
              />
            </div>
          ) : (
            <AvatarFallback className="text-xl font-semibold text-foreground">
              {initials}
            </AvatarFallback>
          )}
        </Avatar>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-2xl font-semibold tracking-tight">
            {session.user.name ?? "Name not provided"}
          </h2>
          <p className="mt-1 break-words text-sm text-muted-foreground">
            {session.user.email ?? "Email not provided"}
          </p>
        </div>
        <ProfileSignOutButton />
      </SurfaceCard>

      <section className="mt-5" aria-label="Profile statistics">
        <SurfaceCard className="p-5 sm:p-6">
          <p className="text-sm font-medium text-muted-foreground">Quizzes played</p>
          <p className="mt-2 text-4xl font-semibold tabular-nums">{quizCount}</p>
          <p className="mt-1 text-sm text-muted-foreground">All-time total</p>
        </SurfaceCard>
      </section>
    </PageShell>
  );
};

export default ProfilePage;
