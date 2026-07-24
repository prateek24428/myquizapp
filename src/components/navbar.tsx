import { getAuthSession } from "@/lib/nextauth";
import Link from "next/link";
import SignInButton from "./SignInButton";
import UserAccountNav from "./UserAccountNav";
import { ThemeToggle } from "./ThemeToggle";

const Navbar = async () => {
  const session = await getAuthSession();

  return (
    <div className="fixed inset-x-0 top-0 z-50 bg-white border-b dark:bg-gray-900">
      <div className="flex items-center justify-between h-16 px-6 mx-auto max-w-7xl">
        
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <p className="px-3 py-1 text-lg font-bold border rounded-lg">
            MyQuizApp
          </p>
        </Link>
        <ThemeToggle/>
        {session?.user ? (
          <UserAccountNav user={session.user} />
        ) : (
          <SignInButton text="Sign in "/>
        )}

      </div>
    </div>
  );
};

export default Navbar;