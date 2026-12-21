import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { getInitials } from '@/lib/format'

type UserAvatarProps = {
  user: { name: string; email: string; image?: string | null }
  className?: string
}

export function UserAvatar({ user, className }: UserAvatarProps) {
  return (
    <Avatar className={className}>
      {user.image ? <AvatarImage src={user.image} alt="" /> : null}
      <AvatarFallback>{getInitials(user.name || user.email)}</AvatarFallback>
    </Avatar>
  )
}
