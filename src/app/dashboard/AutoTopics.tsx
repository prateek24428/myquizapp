import CustomWordCloud from '@/components/CustomWorldClound'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import React from 'react'

type Props = {}

const AutoTopics = (props: Props) => {
  return (
    <Card className='col-span-4'>
        <CardHeader>
            <CardTitle className='text-2xl font-bold'>
                AutoTopics
            </CardTitle>
            <CardDescription>Relax! and let us pick any topic you like</CardDescription>
        </CardHeader>
        <CardContent className='pl-2'><CustomWordCloud/></CardContent>
    </Card>
  )
}

export default AutoTopics