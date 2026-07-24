'use client'
import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { History } from 'lucide-react'

type Props = {}

const HistoryCard = (props: Props) => {
  return (
    <Card className='hover:cursor-pointer hover:opacity-75'>
        <CardHeader className='flex flex-row items-center justify-between pb-2 sp-y-0'>
            <CardTitle className='text-2xl font-bold'>History</CardTitle>
            <History size={25} strokeWidth={2}/>
        </CardHeader>
        <CardContent>
            <p className='text-sm text-muted-foreground'>View your past Quizes here!</p>
        </CardContent>

    </Card>
  )
}

export default HistoryCard