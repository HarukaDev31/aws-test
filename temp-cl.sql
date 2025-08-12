USE appointments_cl;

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
(100, 100, 10, 10, '2024-12-15 09:00:00', TRUE),
(101, 100, 10, 10, '2024-12-15 10:00:00', TRUE),
(102, 100, 20, 20, '2024-12-15 11:00:00', TRUE),
(103, 200, 10, 30, '2024-12-16 09:00:00', TRUE),
(104, 200, 30, 40, '2024-12-16 14:00:00', TRUE);

SELECT * FROM schedules;
