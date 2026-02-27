import { useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  Utensils,
  ShoppingCart,
  Car,
  Home,
  Zap,
  Tv,
  ShoppingBag,
  HeartPulse,
  TrendingUp,
  ArrowLeftRight,
  Repeat,
  Plane,
  GraduationCap,
  Scissors,
  Gift,
  HelpCircle,
  Wallet,
  CreditCard,
  Briefcase,
  Coffee,
  Music,
  Book,
  Phone,
  Wifi,
  Building,
  Dumbbell,
  Baby,
  Dog,
  Wrench,
  Palette,
  Landmark,
  Users,
  Clipboard,
  Shield,
  Scale,
  Megaphone,
  Truck,
  User,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'

const ICON_MAP: Record<string, LucideIcon> = {
  'utensils': Utensils,
  'shopping-cart': ShoppingCart,
  'car': Car,
  'home': Home,
  'zap': Zap,
  'tv': Tv,
  'shopping-bag': ShoppingBag,
  'heart-pulse': HeartPulse,
  'trending-up': TrendingUp,
  'arrow-left-right': ArrowLeftRight,
  'repeat': Repeat,
  'plane': Plane,
  'graduation-cap': GraduationCap,
  'scissors': Scissors,
  'gift': Gift,
  'help-circle': HelpCircle,
  'wallet': Wallet,
  'credit-card': CreditCard,
  'briefcase': Briefcase,
  'coffee': Coffee,
  'music': Music,
  'book': Book,
  'phone': Phone,
  'wifi': Wifi,
  'building': Building,
  'dumbbell': Dumbbell,
  'baby': Baby,
  'dog': Dog,
  'wrench': Wrench,
  'palette': Palette,
  'landmark': Landmark,
  'users': Users,
  'clipboard': Clipboard,
  'shield': Shield,
  'scale': Scale,
  'megaphone': Megaphone,
  'truck': Truck,
  'user': User,
}

/** Resolve a lucide icon name string to its component. Falls back to HelpCircle. */
export function resolveIcon(name: string): LucideIcon {
  return ICON_MAP[name] ?? HelpCircle
}

interface CategoryIconPickerProps {
  value: string
  onChange: (icon: string) => void
}

export function CategoryIconPicker({ value, onChange }: CategoryIconPickerProps) {
  const [open, setOpen] = useState(false)

  const SelectedIcon = resolveIcon(value)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="default" className="w-full justify-start gap-2">
          <SelectedIcon className="size-4" />
          <span className="truncate text-sm">{value}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-3" align="start">
        <div className="grid grid-cols-6 gap-1">
          {Object.entries(ICON_MAP).map(([name, Icon]) => (
            <button
              key={name}
              type="button"
              title={name}
              onClick={() => {
                onChange(name)
                setOpen(false)
              }}
              className={cn(
                'flex items-center justify-center rounded-md p-2 transition-colors hover:bg-accent',
                value === name && 'bg-accent ring-2 ring-primary',
              )}
            >
              <Icon className="size-4" />
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}
