import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'

type Activity = {
  id: string
  topic: string
  timeStarted: Date
}

type Props = {
  activities: Activity[]
}

const formatActivityDate = (date: Date) => {
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${month}/${day}/${date.getUTCFullYear()}`;
};

const RecentActivities = ({ activities }: Props) => {
  return (
    <Card className='col-span-4 lg:col-span-3'>
        <CardHeader>
            <CardTitle className='text-2xl font-bold'>
                Recent Activities
            </CardTitle>
            <CardDescription>
              {activities.length === 0
                ? "You have not played any quizzes yet."
                : `Your ${activities.length === 1 ? "latest quiz" : "latest quizzes"}.`}
            </CardDescription>
        </CardHeader>
        <CardContent className='space-y-2'>
          {activities.length === 0 ? (
            <p className="text-sm text-muted-foreground">Start a quiz to see it here.</p>
          ) : (
            activities.map((activity) => (
              <Link
                key={activity.id}
                href={`/statistics/${activity.id}`}
                className="flex items-center justify-between gap-4 rounded-md border p-3 transition-colors hover:bg-muted"
              >
                <span className="truncate font-medium">{activity.topic}</span>
                <time className="shrink-0 text-sm text-muted-foreground">
                  {formatActivityDate(activity.timeStarted)}
                </time>
              </Link>
            ))
          )}
        </CardContent>
    </Card>
  )
}

export default RecentActivities;