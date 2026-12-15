import SignInButton from "@/components/SignInButton";

export default function HeroSection() {
  return (
    <section className="flex flex-col items-center px-1 pb-16 pt-12 text-center sm:pb-20 sm:pt-16">
      <h1 className="max-w-4xl text-balance text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl md:text-6xl">
        Test your knowledge. Learn faster.
      </h1>
      <p className="mt-6 max-w-2xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg">
        Create a personalised quiz on any topic in seconds and track your progress over time.
      </p>
      <div className="mt-9 flex flex-col items-center gap-3">
        <SignInButton text="Continue with Google" />
        <p className="text-sm text-muted-foreground">Free to use. No credit card needed.</p>
      </div>
    </section>
  );
}
