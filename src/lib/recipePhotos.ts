import { useQuery } from '@tanstack/react-query'
import { supabase } from './supabase'

const bucket = 'recipe-photos'

/** The bucket refuses larger files; checking first gives a clearer message. */
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024

/**
 * Uploads a photo for a recipe and returns its storage path. The path starts
 * with the user id, which the storage policy checks.
 */
export async function uploadRecipePhoto(recipeId: string, file: File): Promise<string> {
  const { data } = await supabase.auth.getSession()
  if (!data.session) throw new Error('Not signed in')

  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const path = `${data.session.user.id}/${recipeId}/${crypto.randomUUID()}.${extension}`
  const { error } = await supabase.storage.from(bucket).upload(path, file, { contentType: file.type })
  if (error) throw error
  return path
}

export async function removeRecipePhoto(path: string): Promise<void> {
  const { error } = await supabase.storage.from(bucket).remove([path])
  if (error) throw error
}

const signedUrlSeconds = 60 * 60

/**
 * A temporary URL for a photo in the private bucket, or undefined while it
 * loads or when there is no photo.
 */
export function useRecipePhotoUrl(path: string | null) {
  const { data } = useQuery({
    queryKey: ['recipePhotoUrl', path],
    queryFn: async () => {
      const { data, error } = await supabase.storage
        .from(bucket)
        .createSignedUrl(path ?? '', signedUrlSeconds)
      if (error) throw error
      return data.signedUrl
    },
    // Only run the query when there is a photo.
    enabled: path !== null,
    // Reuse the URL until shortly before it expires.
    staleTime: (signedUrlSeconds - 5 * 60) * 1000,
  })
  return data
}
