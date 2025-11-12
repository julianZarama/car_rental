export type User = {
  id: number
  nombre: string
  email: string
  contrasena: string
  telefono?: string
  direccion?: string
  nacionalidad?: string
  genero?: number // 1=Masculino, 2=Femenino
  rol: number // 1=admin, 2=cliente
  activo: boolean
  codigo_verificacion?: string
  creado_en: string
}

export type Vehicle = {
  id: number
  marca: string
  modelo: string
  anio?: number
  precio: number // precio por día
  categoria?: number
  transmision?: string
  combustible?: string
  capacidad?: string
  descripcion?: string
  estado: "disponible" | "ocupado" | "mantenimiento"
  creado_en: string
}

export type Reservation = {
  id: number
  usuario_id: number
  vehiculo_id: number
  fecha_recogida: string
  fecha_devolucion: string
  costo_total: number
  metodo_pago?: string
  estado: "confirmada" | "pendiente" | "cancelada" | "completada"
  creado_en: string
}

export type Category = {
  id: number
  nombre: string
  descripcion?: string
}

export type Coupon = {
  id: number
  codigo: string
  descuento: number
  fecha_inicio?: string
  fecha_fin?: string
  activo: boolean
  fecha_creacion: string
}

export type Sobrecosto = {
  id: number
  descripcion: string
  reserva_id: number
  monto: number
}

export type Carrito = {
  id: number
  usuario_id: number
  vehiculo_id: number
  fecha_recogida: string
  fecha_devolucion: string
  creado_en: string
}

export type ImagenVehiculo = {
  id: number
  vehiculo_id: number
  nombre_imagen: string
  orden: number
}

export type Genero = {
  id: number
  nombre: string
}

export type Rol = {
  id: number
  nombre: string
}
