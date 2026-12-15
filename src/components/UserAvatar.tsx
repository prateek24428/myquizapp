import type { User } from 'next-auth'
import { Avatar, AvatarFallback } from './ui/avatar'
import Image from 'next/image'

type Props = {
    user: Pick<User, 'name'|'image'>
}

const UserAvatar = ({user}: Props) => {
  const initials = user.name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase() || "U";

  return (
    <Avatar size="lg" className="ring-1 ring-border">
      {user.image ? (
        <div className='relative w-full h-full aspect-square'>
          <Image
            fill
            src={user.image}
            alt=""
            sizes="40px"
            referrerPolicy="no-referrer"/>
        </div>
      ):(
        <AvatarFallback>
          <span aria-hidden="true">{initials}</span>
        </AvatarFallback>
      )}
    </Avatar>
  )
}

export default UserAvatar