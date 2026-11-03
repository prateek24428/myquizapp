import { Card, CardContent } from "@/components/ui/card";
import { getAuthSession } from "@/lib/nextauth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";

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

  return (
    <main className="w-full max-w-2xl px-4 py-10 mx-auto mt-12">
      <div className="flex items-center justify-between gap-4 mb-8">
        <div>
          <p className="text-sm text-muted-foreground">Account</p>
          <h1 className="text-3xl font-bold">Profile</h1>
        </div>
        <Link href="/dashboard" className="text-sm underline underline-offset-4">
          Back to dashboard
        </Link>
      </div>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <div>
            <p className="text-sm text-muted-foreground">Name</p>
            <p className="font-medium">{session.user.name ?? "Not provided"}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Email</p>
            <p className="font-medium">{session.user.email ?? "Not provided"}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Quizzes played</p>
            <p className="font-medium">{quizCount}</p>
          </div>
        </CardContent>
      </Card>
    </main>
  );
};

export default ProfilePage;
