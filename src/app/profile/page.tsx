"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "../../lib/supabase/client"

export default function ProfilePage() {
  const router = useRouter()
  const supabase = createClient()

  const [email, setEmail] = useState("")
  const [role, setRole] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadProfile = async () => {
      const { data } = await supabase.auth.getUser()

      if (!data.user) {
        router.push("/auth/login")
        return
      }

      setEmail(data.user.email || "")

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single()

      setRole(profile?.role || "customer")
      setLoading(false)
    }

    loadProfile()
  }, [])

  if (loading) {
    return <main className="container">Loading profile...</main>
  }

  return (
    <main className="container">
      <div className="profile-card">
        <h1>My Profile</h1>

        <p>
          <b>Email:</b> {email}
        </p>

        <p>
          <b>Role:</b> {role}
        </p>
      </div>
    </main>
  )
}