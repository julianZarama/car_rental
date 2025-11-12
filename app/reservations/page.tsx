"use client"

import { useAuth } from "@/lib/auth-context"
import { Navbar } from "@/components/navbar"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"

export default function ReservationsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [reservations, setReservations] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login")
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      fetchReservations()
    }
  }, [user])

  const fetchReservations = async () => {
    try {
      const response = await fetch(`/api/reservations?userId=${user?.id}`)
      const data = await response.json()
      setReservations(data)
    } catch (error) {
      console.error("Error fetching reservations:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmada":
        return "bg-green-500/10 border-green-500/20 text-green-700 dark:text-green-400"
      case "pendiente":
        return "bg-yellow-500/10 border-yellow-500/20 text-yellow-700 dark:text-yellow-400"
      case "cancelada":
        return "bg-red-500/10 border-red-500/20 text-red-700 dark:text-red-400"
      case "completada":
        return "bg-blue-500/10 border-blue-500/20 text-blue-700 dark:text-blue-400"
      default:
        return "bg-slate-500/10 border-slate-500/20 text-slate-700 dark:text-slate-400"
    }
  }

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      confirmada: "Confirmada",
      pendiente: "Pendiente",
      cancelada: "Cancelada",
      completada: "Completada",
    }
    return labels[status] || status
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

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="space-y-8">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-card-foreground mb-2">Mis Reservas</h1>
              <p className="text-muted-foreground">Consulta todas tus reservas y su estado</p>
            </div>
            <Button
              onClick={() => router.push("/vehicles")}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              Nueva Reserva
            </Button>
          </div>

          {/* Content */}
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin">
                <div className="w-8 h-8 border-4 border-border border-t-primary rounded-full"></div>
              </div>
            </div>
          ) : reservations.length === 0 ? (
            <div className="bg-card border border-border rounded-lg p-12 text-center">
              <svg
                className="w-12 h-12 text-muted-foreground mx-auto mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <h3 className="text-lg font-semibold text-card-foreground mb-2">No tienes reservas</h3>
              <p className="text-muted-foreground mb-6">
                Aún no has hecho ninguna reserva. Explora nuestro catálogo de vehículos.
              </p>
              <Button
                onClick={() => router.push("/vehicles")}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                Ver Vehículos Disponibles
              </Button>
            </div>
          ) : (
            <div className="grid gap-6">
              {reservations.map((reserva) => (
                <div
                  key={reserva.id}
                  className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition"
                >
                  <div className="grid md:grid-cols-2 gap-6 mb-6">
                    {/* Reservation Info */}
                    <div>
                      <h3 className="text-lg font-semibold text-card-foreground mb-4">Reserva #{reserva.id}</h3>
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm text-muted-foreground">Vehículo</p>
                          <p className="font-medium text-card-foreground">
                            {reserva.vehiculo_marca} {reserva.vehiculo_modelo}
                          </p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-muted-foreground">Recogida</p>
                            <p className="font-medium text-card-foreground">
                              {new Date(reserva.fecha_recogida).toLocaleDateString("es-ES")}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(reserva.fecha_recogida).toLocaleTimeString("es-ES", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Devolución</p>
                            <p className="font-medium text-card-foreground">
                              {new Date(reserva.fecha_devolucion).toLocaleDateString("es-ES")}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(reserva.fecha_devolucion).toLocaleTimeString("es-ES", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Cost & Status */}
                    <div className="space-y-4">
                      <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-4">
                        <p className="text-sm text-muted-foreground mb-1">Costo Total</p>
                        <p className="text-3xl font-bold text-primary">${reserva.costo_total.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">Estado</p>
                        <div
                          className={`inline-block px-3 py-1 rounded-lg border text-sm font-medium ${getStatusColor(reserva.estado)}`}
                        >
                          {getStatusLabel(reserva.estado)}
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        <p>Creada: {new Date(reserva.created_at).toLocaleDateString("es-ES")}</p>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 pt-6 border-t border-border">
                    <Button variant="outline" size="sm">
                      Ver Detalles
                    </Button>
                    {reserva.estado === "pendiente" && (
                      <Button variant="destructive" size="sm">
                        Cancelar Reserva
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
