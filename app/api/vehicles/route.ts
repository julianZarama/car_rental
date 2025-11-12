// GET /api/vehicles - Get all vehicles or filter by availability
import { mockVehicles } from "@/lib/mock-data"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const estado = searchParams.get("estado")

  let vehicles = mockVehicles

  if (estado) {
    vehicles = vehicles.filter((v) => v.estado === estado)
  }

  return Response.json(vehicles)
}
