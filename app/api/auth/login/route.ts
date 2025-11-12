// POST /api/auth/login - User login
import { mockUsers } from "@/lib/mock-data"

export async function POST(request: Request) {
  const { email, password } = await request.json()

  // For demo purposes, accept any email and password "password"
  // In production, verify against hashed passwords in DB
  if (!email || password !== "password") {
    return Response.json({ error: "Invalid credentials" }, { status: 401 })
  }

  // Find or create user for demo
  let user = mockUsers.find((u) => u.email === email)
  if (!user) {
    user = {
      id: String(mockUsers.length + 1),
      nombre: email.split("@")[0],
      email,
      created_at: new Date().toISOString(),
    }
    mockUsers.push(user)
  }

  return Response.json(user)
}
