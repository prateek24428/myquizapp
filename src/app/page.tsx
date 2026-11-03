import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import SignInButton from "@/components/SignInButton";
import MagnetLines from "@/components/MagnetLines";
import { getAuthSession } from "@/lib/nextauth";
import {redirect} from 'next/navigation'

export default async function Home() {
  const session = await getAuthSession()
  if(session?.user){
    redirect('/dashboard')
  }
  return (
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden px-4"
      style={{
        background:
          "radial-gradient(circle at 50% -20%, #475569 0%, transparent 42%), linear-gradient(135deg, #050608 0%, #171a1f 48%, #08090b 100%)",
      }}
    >
      <div className="pointer-events-none absolute inset-0 z-0 opacity-60" aria-hidden="true">
        <MagnetLines
          rows={undefined}
          columns={undefined}
          containerSize={undefined}
          accentColor={undefined}
          style={undefined}
          spacing={32}
          lineColor="#94a3b8"
          lineWidth={1.5}
          lineHeight={20}
          baseAngle={-10}
          mode="orbit"
          radius={180}
          fade={0.7}
          edgeFade={0.25}
        />
      </div>
      <Card className="relative z-10 w-full max-w-[360px] bg-background/90 shadow-xl backdrop-blur-sm">
        <CardHeader>
          <CardTitle>Welcome to MyQuizApp!</CardTitle>
          <CardDescription>
            Hi there, want to improve? Sign in now and start testing your knowledge.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SignInButton text="Sign in with Google!" />
        </CardContent>
      </Card>
    </div>
  );
}