'use client'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { History } from 'lucide-react'
import Link from 'next/link'

const HistoryCard = () => {
  return (
    <Link href="/history" className="block transition-opacity hover:opacity-75">
      <Card>
        <CardHeader className='flex flex-row items-center justify-between pb-2 sp-y-0'>
            <CardTitle className='text-2xl font-bold'>History</CardTitle>
            <History size={25} strokeWidth={2}/>
        </CardHeader>
        <CardContent>
            <p className='text-sm text-muted-foreground'>View your past quizzes here!</p>
        </CardContent>
      </Card>
    </Link>
  )
}

export default HistoryCard