-- Script para insertar schedules del 1 al 999 en PE
USE appointments_pe;

-- Insertar schedules del 1 al 999 para PE
INSERT INTO schedules (id, center_id, specialty_id, medic_id, appointment_date, is_available) 
SELECT 
    n.num as id,
    ((n.num - 1) % 10) + 1 as center_id,
    ((n.num - 1) % 20) + 1 as specialty_id,
    ((n.num - 1) % 50) + 1 as medic_id,
    DATE_ADD('2024-12-15 09:00:00', INTERVAL ((n.num - 1) % 365) DAY) + INTERVAL (((n.num - 1) % 8) * 1) HOUR as appointment_date,
    1 as is_available
FROM (
    SELECT @rownum := @rownum + 1 AS num
    FROM 
        (SELECT 0 UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) t1,
        (SELECT 0 UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) t2,
        (SELECT 0 UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) t3,
        (SELECT @rownum := 0) r
    WHERE @rownum < 999
) n
ON DUPLICATE KEY UPDATE 
    is_available = 1,
    updated_at = CURRENT_TIMESTAMP;

-- Insertar schedules del 1 al 999 para CL  
USE appointments_cl;

INSERT INTO schedules (id, center_id, specialty_id, medic_id, appointment_date, is_available) 
SELECT 
    n.num as id,
    ((n.num - 1) % 10) + 100 as center_id,  -- Centros 100-109 para CL
    ((n.num - 1) % 20) + 10 as specialty_id, -- Especialidades 10-29 para CL
    ((n.num - 1) % 50) + 100 as medic_id,    -- Medicos 100-149 para CL
    DATE_ADD('2024-12-15 09:00:00', INTERVAL ((n.num - 1) % 365) DAY) + INTERVAL (((n.num - 1) % 8) * 1) HOUR as appointment_date,
    1 as is_available
FROM (
    SELECT @rownum := @rownum + 1 AS num
    FROM 
        (SELECT 0 UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) t1,
        (SELECT 0 UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) t2,
        (SELECT 0 UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) t3,
        (SELECT @rownum := 0) r
    WHERE @rownum < 999
) n
ON DUPLICATE KEY UPDATE 
    is_available = 1,
    updated_at = CURRENT_TIMESTAMP;
