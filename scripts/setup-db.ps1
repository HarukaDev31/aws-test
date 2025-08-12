# PowerShell script para configurar las bases de datos
# Uso: .\setup-db.ps1 dev

param(
    [Parameter(Mandatory=$true)]
    [ValidateSet("dev", "prod")]
    [string]$Stage
)

Write-Host "🔧 Configurando base de datos para stage: $Stage" -ForegroundColor Green

# Configuración por stage
$config = @{
    dev = @{
        hostPE = "medical-appointments-v4-mysql-pe-dev.cy16w0gw05bw.us-east-1.rds.amazonaws.com"
        hostCL = "medical-appointments-v4-mysql-cl-dev.cy16w0gw05bw.us-east-1.rds.amazonaws.com"
        dbPE = "appointments_pe"
        dbCL = "appointments_cl"
    }
    prod = @{
        hostPE = "medical-appointments-v4-mysql-pe-prod.cy16w0gw05bw.us-east-1.rds.amazonaws.com"
        hostCL = "medical-appointments-v4-mysql-cl-prod.cy16w0gw05bw.us-east-1.rds.amazonaws.com"
        dbPE = "appointments_pe_prod"
        dbCL = "appointments_cl_prod"
    }
}

$user = "admin"
$password = "Admin123!"
$currentConfig = $config[$Stage]

Write-Host "📋 Configuración para $Stage:"
Write-Host "  PE Host: $($currentConfig.hostPE)"
Write-Host "  CL Host: $($currentConfig.hostCL)"

# Función para ejecutar SQL
function Execute-SQL {
    param($Host, $Database, $SqlCommand)
    
    Write-Host "🔍 Ejecutando en $Host/$Database..." -ForegroundColor Yellow
    
    # Crear comando mysql
    $mysqlCmd = "mysql -h $Host -u $user -p'$password' -D $Database -e `"$SqlCommand`""
    
    Write-Host "💡 Comando sugerido:"
    Write-Host $mysqlCmd -ForegroundColor Cyan
    Write-Host ""
}

# SQL para crear tabla schedules
$createTableSQL = @"
CREATE TABLE IF NOT EXISTS schedules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    center_id INT NOT NULL,
    specialty_id INT NOT NULL,
    medic_id INT NOT NULL,
    appointment_date DATETIME NOT NULL,
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_center_specialty (center_id, specialty_id),
    INDEX idx_appointment_date (appointment_date),
    INDEX idx_available (is_available)
);
"@

# SQL para insertar datos de ejemplo
$insertDataPE = @"
INSERT IGNORE INTO schedules (id, center_id, specialty_id, medic_id, appointment_date, is_available) VALUES
(1, 1, 1, 1, '2024-12-15 09:00:00', TRUE),
(2, 1, 1, 1, '2024-12-15 10:00:00', TRUE),
(3, 1, 2, 2, '2024-12-15 11:00:00', TRUE),
(4, 2, 1, 3, '2024-12-16 09:00:00', TRUE),
(5, 2, 3, 4, '2024-12-16 14:00:00', TRUE);
"@

$insertDataCL = @"
INSERT IGNORE INTO schedules (id, center_id, specialty_id, medic_id, appointment_date, is_available) VALUES
(100, 100, 10, 10, '2024-12-15 09:00:00', TRUE),
(101, 100, 10, 10, '2024-12-15 10:00:00', TRUE),
(102, 100, 20, 20, '2024-12-15 11:00:00', TRUE),
(103, 200, 10, 30, '2024-12-16 09:00:00', TRUE),
(104, 200, 30, 40, '2024-12-16 14:00:00', TRUE);
"@

Write-Host "🚀 Instrucciones para configurar las bases de datos:" -ForegroundColor Green
Write-Host ""
Write-Host "1. Instalar MySQL cliente (si no lo tienes):"
Write-Host "   - Descargar de: https://dev.mysql.com/downloads/mysql/"
Write-Host "   - O usar Docker: docker run -it --rm mysql:8.0 mysql -h HOST -u USER -p"
Write-Host ""

Write-Host "2. Crear tabla schedules en PE:" -ForegroundColor Yellow
Execute-SQL $currentConfig.hostPE $currentConfig.dbPE $createTableSQL

Write-Host "3. Insertar datos de ejemplo en PE:" -ForegroundColor Yellow
Execute-SQL $currentConfig.hostPE $currentConfig.dbPE $insertDataPE

Write-Host "4. Crear tabla schedules en CL:" -ForegroundColor Yellow
Execute-SQL $currentConfig.hostCL $currentConfig.dbCL $createTableSQL

Write-Host "5. Insertar datos de ejemplo en CL:" -ForegroundColor Yellow
Execute-SQL $currentConfig.hostCL $currentConfig.dbCL $insertDataCL

Write-Host ""
Write-Host "📋 Para verificar:" -ForegroundColor Green
Write-Host "mysql -h $($currentConfig.hostPE) -u $user -p'$password' -D $($currentConfig.dbPE) -e 'SELECT * FROM schedules;'"
Write-Host "mysql -h $($currentConfig.hostCL) -u $user -p'$password' -D $($currentConfig.dbCL) -e 'SELECT * FROM schedules;'"
