import { Star } from "lucide-react"
import { cn } from "@/lib/utils"

interface StarRatingProps {
  rating: number
  maxRating?: number
  readonly?: boolean
  className?: string
}

export function StarRating({ rating, maxRating = 5, readonly = false, className }: StarRatingProps) {
  return (
    <div className={cn("flex items-center space-x-1", className)}>
      {Array.from({ length: maxRating }, (_, i) => (
        <Star
          key={i}
          className={cn(
            "h-4 w-4",
            i < rating ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200",
            !readonly && "cursor-pointer hover:scale-110 transition-transform",
          )}
        />
      ))}
      <span className="ml-2 text-sm text-gray-600">
        {rating}/{maxRating}
      </span>
    </div>
  )
}
