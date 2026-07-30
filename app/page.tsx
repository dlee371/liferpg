import { redirect } from 'next/navigation'

// Middleware redirects to /login if unauthenticated
export default function RootPage() {
  redirect('/dashboard')
}
