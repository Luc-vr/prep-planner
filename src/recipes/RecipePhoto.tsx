import { useRecipePhotoUrl } from '../lib/recipePhotos'

interface RecipePhotoProps {
  path: string | null
  alt: string
  className?: string
}

/** Shows a recipe photo from the private bucket; renders nothing without one. */
export function RecipePhoto({ path, alt, className }: RecipePhotoProps) {
  const url = useRecipePhotoUrl(path)
  if (!url) return null
  return <img src={url} alt={alt} className={className} />
}
