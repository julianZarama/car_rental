<?php

require_once __DIR__ . '/../../config/database.php';

class Helper {
    private $db;

    public function __construct() {
        $database = new Database();
        $this->db = $database->getConnection();
    }

    /**
     * Obtiene un vehículo con sus imágenes
     */
    public function getVehicleWithImages($vehicleId) {
        $query = "SELECT v.* FROM vehiculos v WHERE v.id = :id";
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':id', $vehicleId);
        $stmt->execute();
        
        if ($stmt->rowCount() === 0) return null;
        
        $vehicle = $stmt->fetch(PDO::FETCH_ASSOC);
        
        // Obtener imágenes
        $imgQuery = "SELECT nombre_imagen FROM imagenes_vehiculos WHERE vehiculo_id = :id ORDER BY orden";
        $imgStmt = $this->db->prepare($imgQuery);
        $imgStmt->bindParam(':id', $vehicleId);
        $imgStmt->execute();
        
        $vehicle['imagenes'] = $imgStmt->fetchAll(PDO::FETCH_ASSOC);
        
        return $vehicle;
    }

    /**
     * Obtiene categorías disponibles
     */
    public function getCategories() {
        $query = "SELECT * FROM categorias ORDER BY nombre";
        $stmt = $this->db->prepare($query);
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    /**
     * Obtiene vehículos disponibles en un rango de fechas
     */
    public function getAvailableVehicles($startDate, $endDate) {
        $query = "
            SELECT v.* 
            FROM vehiculos v
            WHERE v.estado = 'disponible'
            AND v.id NOT IN (
                SELECT DISTINCT vehiculo_id 
                FROM reservas 
                WHERE estado IN ('confirmada', 'pendiente')
                AND fecha_recogida < :endDate 
                AND fecha_devolucion > :startDate
            )
            ORDER BY v.marca, v.modelo
        ";
        
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':startDate', $startDate);
        $stmt->bindParam(':endDate', $endDate);
        $stmt->execute();
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    /**
     * Calcula el costo total de una reserva
     */
    public function calculateReservationCost($vehicleId, $startDate, $endDate, $couponCode = null) {
        // Obtener precio del vehículo
        $query = "SELECT precio FROM vehiculos WHERE id = :id";
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':id', $vehicleId);
        $stmt->execute();
        
        if ($stmt->rowCount() === 0) return null;
        
        $vehicle = $stmt->fetch(PDO::FETCH_ASSOC);
        $dailyPrice = $vehicle['precio'];
        
        // Calcular días
        $start = new DateTime($startDate);
        $end = new DateTime($endDate);
        $interval = $start->diff($end);
        $days = max(1, $interval->days);
        
        $subtotal = $dailyPrice * $days;
        $discount = 0;
        
        // Aplicar cupón si existe
        if ($couponCode) {
            $couponQuery = "
                SELECT descuento FROM cupones 
                WHERE codigo = :codigo 
                AND activo = 1 
                AND (fecha_inicio IS NULL OR fecha_inicio <= CURDATE())
                AND (fecha_fin IS NULL OR fecha_fin >= CURDATE())
            ";
            $couponStmt = $this->db->prepare($couponQuery);
            $couponStmt->bindParam(':codigo', $couponCode);
            $couponStmt->execute();
            
            if ($couponStmt->rowCount() > 0) {
                $coupon = $couponStmt->fetch(PDO::FETCH_ASSOC);
                $discount = ($subtotal * $coupon['descuento']) / 100;
            }
        }
        
        return [
            'daily_price' => $dailyPrice,
            'days' => $days,
            'subtotal' => $subtotal,
            'discount' => $discount,
            'total' => $subtotal - $discount
        ];
    }

    /**
     * Obtiene reservas de un usuario
     */
    public function getUserReservations($userId) {
        $query = "
            SELECT r.*, v.marca, v.modelo, u.nombre 
            FROM reservas r
            JOIN vehiculos v ON r.vehiculo_id = v.id
            JOIN usuarios u ON r.usuario_id = u.id
            WHERE r.usuario_id = :userId
            ORDER BY r.creado_en DESC
        ";
        
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':userId', $userId);
        $stmt->execute();
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    /**
     * Obtiene carrito del usuario
     */
    public function getCartItems($userId) {
        $query = "
            SELECT c.*, v.marca, v.modelo, v.precio, v.estado
            FROM carrito c
            JOIN vehiculos v ON c.vehiculo_id = v.id
            WHERE c.usuario_id = :userId
            ORDER BY c.creado_en DESC
        ";
        
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':userId', $userId);
        $stmt->execute();
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    /**
     * Obtiene sobrecostos de una reserva
     */
    public function getReservationCharges($reservationId) {
        $query = "
            SELECT * FROM sobrecostos 
            WHERE reserva_id = :reservationId
        ";
        
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':reservationId', $reservationId);
        $stmt->execute();
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    /**
     * Calcula el total de sobrecostos
     */
    public function getTotalCharges($reservationId) {
        $query = "
            SELECT COALESCE(SUM(monto), 0) as total 
            FROM sobrecostos 
            WHERE reserva_id = :reservationId
        ";
        
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':reservationId', $reservationId);
        $stmt->execute();
        
        $result = $stmt->fetch(PDO::FETCH_ASSOC);
        return $result['total'] ?? 0;
    }

    /**
     * Obtiene estadísticas de reservas
     */
    public function getReservationStats() {
        $query = "
            SELECT 
                COUNT(*) as total_reservas,
                SUM(CASE WHEN estado = 'confirmada' THEN 1 ELSE 0 END) as confirmadas,
                SUM(CASE WHEN estado = 'pendiente' THEN 1 ELSE 0 END) as pendientes,
                SUM(costo_total) as ingresos_totales
            FROM reservas
        ";
        
        $stmt = $this->db->prepare($query);
        $stmt->execute();
        
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    /**
     * Obtiene vehículos más alquilados
     */
    public function getTopVehicles($limit = 10) {
        $query = "
            SELECT v.id, v.marca, v.modelo, COUNT(r.id) as veces_alquilado
            FROM vehiculos v
            LEFT JOIN reservas r ON v.id = r.vehiculo_id AND r.estado = 'confirmada'
            GROUP BY v.id
            ORDER BY veces_alquilado DESC
            LIMIT :limit
        ";
        
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':limit', $limit, PDO::PARAM_INT);
        $stmt->execute();
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}
?>
