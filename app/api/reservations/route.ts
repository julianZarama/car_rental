// GET /api/reservations - Get user reservations
// POST /api/reservations - Create new reservation
import { mockReservations, mockVehicles } from "@/lib/mock-data"
import type { Reservation } from "@/lib/types"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const userId = searchParams.get("userId")

  if (userId) {
    const reservations = mockReservations.filter((r) => r.user_id === userId)
    // Enrich with vehicle data
    return Response.json(
      reservations.map((r) => ({
        ...r,
        vehiculo_marca: mockVehicles.find((v) => v.id === r.vehicle_id)?.marca,
        vehiculo_modelo: mockVehicles.find((v) => v.id === r.vehicle_id)?.modelo,
      })),
    )
  }

  return Response.json(mockReservations)
}

export async function POST(request: Request) {
  const data = await request.json()
  const newReservation: Reservation = {
    id: String(mockReservations.length + 1),
    ...data,
    created_at: new Date().toISOString(),
  }

  mockReservations.push(newReservation)
  return Response.json(newReservation, { status: 201 })
}
