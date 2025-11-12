"use client"

import type React from "react"

import { useAuth } from "@/lib/auth-context"
import { Navbar } from "@/components/navbar"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import type { Vehicle } from "@/lib/types"
import { Button } from "@/components/ui/button"

export default function VehiclesPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedVehicle, setSelectedVehicle] = useState<string | null>(null)
  const [showBookingForm, setShowBookingForm] = useState(false)
  const [formData, setFormData] = useState({
    fecha_recogida: "",
    fecha_devolucion: "",
  })

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login")
    }
  }, [user, loading, router])

  useEffect(() => {
    fetchVehicles()
  }, [])

  const fetchVehicles = async () => {
    try {
      const response = await fetch("/api/vehicles?estado=disponible")
      const data = await response.json()
      setVehicles(data)
    } catch (error) {
      console.error("Error fetching vehicles:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const calculateCost = (dailyPrice: number, checkIn: string, checkOut: string) => {
    if (!checkIn || !checkOut) return dailyPrice
    const days = Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24))
    return dailyPrice * Math.max(days, 1)
  }

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedVehicle || !user) return

    const vehicle = vehicles.find((v) => v.id === selectedVehicle)
    if (!vehicle) return

    const costo_total = calculateCost(vehicle.precio_diario, formData.fecha_recogida, formData.fecha_devolucion)

    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user.id,
          vehicle_id: vehicle.id,
          fecha_recogida: formData.fecha_recogida,
          fecha_devolucion: formData.fecha_devolucion,
          costo_total,
          estado: "pendiente",
        }),
      })

      if (response.ok) {
        alert("Reserva creada exitosamente")
        setShowBookingForm(false)
        setSelectedVehicle(null)
        setFormData({ fecha_recogida: "", fecha_devolucion: "" })
        router.push("/reservations")
      }
    } catch (error) {
      console.error("Error creating reservation:", error)
      alert("Error al crear la reserva")
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin">
          <div className="w-12 h-12 border-4 border-border border-t-primary rounded-full"></div>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="space-y-8">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold text-card-foreground mb-2">Nuestros Vehículos</h1>
            <p className="text-muted-foreground">Selecciona el vehículo perfecto para tu próximo viaje</p>
          </div>

          {/* Vehicles Grid */}
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin">
                <div className="w-8 h-8 border-4 border-border border-t-primary rounded-full"></div>
              </div>
            </div>
          ) : vehicles.length === 0 ? (
            <div className="bg-card border border-border rounded-lg p-12 text-center">
              <p className="text-muted-foreground">No hay vehículos disponibles en este momento.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {vehicles.map((vehicle) => (
                <div
                  key={vehicle.id}
                  className="bg-card border border-border rounded-lg overflow-hidden hover:border-primary/50 transition"
                >
                  {/* Vehicle Image Placeholder */}
                  <div className="w-full h-48 bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-800 flex items-center justify-center">
                    <svg
                      className="w-20 h-20 text-muted-foreground opacity-50"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>

                  {/* Vehicle Details */}
                  <div className="p-6 space-y-4">
                    <div>
                      <h3 className="text-xl font-semibold text-card-foreground">
                        {vehicle.marca} {vehicle.modelo}
                      </h3>
                      <p className="text-sm text-muted-foreground">{vehicle.year}</p>
                    </div>

                    {vehicle.descripcion && <p className="text-sm text-muted-foreground">{vehicle.descripcion}</p>}

                    {/* Features */}
                    <div className="grid grid-cols-2 gap-3 py-3 border-y border-border">
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-primary" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9 12a3 3 0 100-6 3 3 0 000 6zm0 1a4 4 0 100-8 4 4 0 000 8zm0-1a3 3 0 100-6 3 3 0 000 6z" />
                        </svg>
                        <span className="text-xs text-muted-foreground">Placa: {vehicle.placa}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-primary" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M10.5 1.5H3a1.5 1.5 0 0 0-1.5 1.5v14a1.5 1.5 0 0 0 1.5 1.5h14a1.5 1.5 0 0 0 1.5-1.5V9.5" />
                        </svg>
                        <span className="text-xs text-muted-foreground">Disponible</span>
                      </div>
                    </div>

                    {/* Price */}
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-bold text-primary">${vehicle.precio_diario}</span>
                      <span className="text-sm text-muted-foreground">/día</span>
                    </div>

                    {/* Action Button */}
                    <Button
                      onClick={() => {
                        setSelectedVehicle(vehicle.id)
                        setShowBookingForm(true)
                      }}
                      className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                    >
                      Reservar Ahora
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Booking Modal */}
        {showBookingForm && selectedVehicle && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-card border border-border rounded-lg max-w-md w-full p-6 space-y-4">
              <div>
                <h2 className="text-2xl font-bold text-card-foreground">Reserva tu Vehículo</h2>
                <p className="text-sm text-muted-foreground">
                  {vehicles.find((v) => v.id === selectedVehicle)?.marca}{" "}
                  {vehicles.find((v) => v.id === selectedVehicle)?.modelo}
                </p>
              </div>

              <form onSubmit={handleBooking} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-card-foreground mb-2">Fecha de Recogida</label>
                  <input
                    type="datetime-local"
                    name="fecha_recogida"
                    value={formData.fecha_recogida}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-card-foreground mb-2">Fecha de Devolución</label>
                  <input
                    type="datetime-local"
                    name="fecha_devolucion"
                    value={formData.fecha_devolucion}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition"
                    required
                  />
                </div>

                {/* Price Preview */}
                {formData.fecha_recogida && formData.fecha_devolucion && (
                  <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg">
                    <p className="text-sm text-muted-foreground mb-1">Costo Estimado</p>
                    <p className="text-2xl font-bold text-primary">
                      $
                      {calculateCost(
                        vehicles.find((v) => v.id === selectedVehicle)?.precio_diario || 0,
                        formData.fecha_recogida,
                        formData.fecha_devolucion,
                      ).toFixed(2)}
                    </p>
                  </div>
                )}

                <div className="flex gap-3 pt-4">
                  <Button type="submit" className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground">
                    Confirmar Reserva
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowBookingForm(false)
                      setSelectedVehicle(null)
                    }}
                  >
                    Cancelar
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
