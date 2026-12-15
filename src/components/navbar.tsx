import Image from "next/image";
import Link from "next/link";
import { getAuthSession } from "@/lib/nextauth";
import NavbarPill from "./NavbarPill";

const Navbar = async () => {
  const session = await getAuthSession();

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 rounded-md text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
          aria-label="MyQuizApp home"
        >
          <Image src="/LOGO.png" alt="" width={30} height={30} priority />
          <span className="whitespace-nowrap text-base font-bold tracking-tight sm:text-lg">
            MyQuizApp
          </span>
        </Link>
        <NavbarPill
          user={
            session?.user
              ? {
                  name: session.user.name,
                  email: session.user.email,
                  image: session.user.image,
                }
              : null
          }
        />
      </div>
    </header>
  );
};

export default Navbar;
