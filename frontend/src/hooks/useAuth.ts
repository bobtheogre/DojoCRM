// src/hooks/useAuth.ts
import { useUser } from '@stackframe/react'

export const useAuth = () => {
  const user = useUser()
  
  return {
    user,
    loading: user === undefined, // undefined means loading, null means no user
    signOut: () => user?.signOut(),
    // Add other auth methods as needed
  }
}
