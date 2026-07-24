import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import SignInButton from "@/components/SignInButton";
import { getAuthSession } from "@/lib/nextauth";
import {redirect} from 'next/navigation'

export default async function Home() {
  const session = await getAuthSession()
  if(session?.user){
    redirect('/dashboard')
  }
  return (
    <div className="absolute -translate-x-1/2 -translate-y-1/2 top-1/2 left-1/2 right -1/2">
      <Card className="w-[300px]">
        <CardHeader>
          <CardTitle>
            Welcome to MyQuizApp!
          </CardTitle>
          <CardDescription>Hi there wanna improve? Login now and start testing your knowledge.</CardDescription>
        </CardHeader>
        <CardContent><SignInButton text="Sign in with Google!"/></CardContent>
      </Card>
      
    </div>
  );
}