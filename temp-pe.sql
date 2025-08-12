USE appointments_pe;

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

INSERT IGNORE INTO schedules (id, center_id, specialty_id, medic_id, appointment_date, is_available) VALUES
(1, 1, 1, 1, '2024-12-15 09:00:00', TRUE),
(2, 1, 1, 1, '2024-12-15 10:00:00', TRUE),
(3, 1, 2, 2, '2024-12-15 11:00:00', TRUE),
(4, 2, 1, 3, '2024-12-16 09:00:00', TRUE),
(5, 2, 3, 4, '2024-12-16 14:00:00', TRUE);

SELECT * FROM schedules;
