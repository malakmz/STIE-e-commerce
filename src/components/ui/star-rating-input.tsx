"use client"

import { Star } from "lucide-react"
import { cn } from "@/lib/utils"

interface StarRatingInputProps {
  rating: number
  onChange: (rating: number) => void
  maxRating?: number
  className?: string
}

export function StarRatingInput({ rating, onChange, maxRating = 5, className }: StarRatingInputProps) {
  return (
    <div className={cn("flex items-center space-x-1", className)}>
      {Array.from({ length: maxRating }, (_, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onChange(i + 1)}
          className="focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
        >
          <Star
            className={cn(
              "h-6 w-6 cursor-pointer hover:scale-110 transition-transform",
              i < rating
                ? "fill-yellow-400 text-yellow-400"
                : "fill-gray-200 text-gray-200 hover:fill-yellow-200 hover:text-yellow-200",
            )}
          />
        </button>
      ))}
      <span className="ml-2 text-sm text-gray-600">
        {rating}/{maxRating}
      </span>
    </div>
  )
}
