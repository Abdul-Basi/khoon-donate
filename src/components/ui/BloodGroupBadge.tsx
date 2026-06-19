import { cn } from '../../lib/utils'
import type { BloodGroup } from '../../types/database'

interface BloodGroupBadgeProps {
  bloodGroup: BloodGroup
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
}

export function BloodGroupBadge({
  bloodGroup,
  size = 'md',
  showLabel = false,
}: BloodGroupBadgeProps) {
  return (
    <div className="flex items-center gap-1">
      <span
        className={cn(
          'inline-flex items-center justify-center font-bold rounded-full bg-primary-red text-white',
          {
            'w-8 h-8 text-sm': size === 'sm',
            'w-10 h-10 text-base': size === 'md',
            'w-12 h-12 text-lg': size === 'lg',
          }
        )}
      >
        {bloodGroup}
      </span>
      {showLabel && (
        <span className="text-sm text-text-dark">Blood Group</span>
      )}
    </div>
  )
}