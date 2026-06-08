-- ============================================================
-- MPTMS — Multi-Platform Tourist Management System
-- MySQL 8.0+ Database Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS mptms
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE mptms;

-- ============================================================
-- 1. USERS — Unified user table (tourists, guides, admins)
-- ============================================================
CREATE TABLE users (
    id              BIGINT          AUTO_INCREMENT PRIMARY KEY,
    email           VARCHAR(255)    NOT NULL UNIQUE,
    password_hash   VARCHAR(255)    NOT NULL,
    full_name       VARCHAR(150)    NOT NULL,
    phone           VARCHAR(20)     NULL,
    role            ENUM('tourist','guide','admin') NOT NULL,
    avatar_url      VARCHAR(500)    NULL,
    is_active       TINYINT(1)      NOT NULL DEFAULT 1,
    fcm_token       VARCHAR(500)    NULL COMMENT 'Firebase Cloud Messaging token for push notifications',
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_users_role_active (role, is_active),
    INDEX idx_users_email (email)
) ENGINE=InnoDB;

-- ============================================================
-- 2. TOURIST SPOTS — Points of interest / attractions
-- ============================================================
CREATE TABLE tourist_spots (
    id              BIGINT          AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(200)    NOT NULL,
    slug            VARCHAR(200)    NOT NULL UNIQUE,
    description     TEXT            NULL,
    location        VARCHAR(300)    NULL,
    latitude        DECIMAL(10,7)   NULL,
    longitude       DECIMAL(10,7)   NULL,
    category        VARCHAR(100)    NULL COMMENT 'museum, beach, temple, park, etc.',
    images          JSON            NULL COMMENT 'Array of image URLs',
    opening_hours   VARCHAR(200)    NULL COMMENT 'e.g. 09:00-17:00',
    entry_fee       DECIMAL(10,2)   NOT NULL DEFAULT 0,
    rating          DECIMAL(3,2)    NOT NULL DEFAULT 0 COMMENT 'Average from reviews',
    is_active       TINYINT(1)      NOT NULL DEFAULT 1,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_spots_slug (slug),
    INDEX idx_spots_category (category),
    INDEX idx_spots_active (is_active)
) ENGINE=InnoDB;

-- ============================================================
-- 3. TOUR PACKAGES — Bookable tour templates
-- ============================================================
CREATE TABLE tour_packages (
    id              BIGINT          AUTO_INCREMENT PRIMARY KEY,
    title           VARCHAR(300)    NOT NULL,
    slug            VARCHAR(300)    NOT NULL UNIQUE,
    description     TEXT            NULL,
    duration_days   TINYINT         NOT NULL,
    price_per_person DECIMAL(10,2)  NOT NULL,
    max_capacity    INT             NOT NULL COMMENT 'Max people per tour instance',
    difficulty      ENUM('easy','moderate','challenging') NOT NULL DEFAULT 'easy',
    cover_image     VARCHAR(500)    NULL,
    status          ENUM('draft','active','inactive') NOT NULL DEFAULT 'draft',
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_packages_slug (slug),
    INDEX idx_packages_status (status)
) ENGINE=InnoDB;

-- ============================================================
-- 4. TOUR PACKAGE SPOTS — M:N junction with visit ordering
-- ============================================================
CREATE TABLE tour_package_spots (
    id                  BIGINT  AUTO_INCREMENT PRIMARY KEY,
    tour_package_id     BIGINT  NOT NULL,
    spot_id             BIGINT  NOT NULL,
    visit_order         INT     NOT NULL COMMENT 'Sequence in the tour itinerary',
    estimated_minutes   INT     NULL COMMENT 'Time allocated at this spot',

    CONSTRAINT fk_pkg_spots_package
        FOREIGN KEY (tour_package_id) REFERENCES tour_packages(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_pkg_spots_spot
        FOREIGN KEY (spot_id) REFERENCES tourist_spots(id)
        ON DELETE RESTRICT ON UPDATE CASCADE,

    INDEX idx_pkg_spots_package (tour_package_id, visit_order),
    INDEX idx_pkg_spots_spot (spot_id)
) ENGINE=InnoDB;

-- ============================================================
-- 5. BOOKINGS — Core booking record
-- ============================================================
CREATE TABLE bookings (
    id                  BIGINT          AUTO_INCREMENT PRIMARY KEY,
    booking_ref         VARCHAR(20)     NOT NULL UNIQUE COMMENT 'Human-readable: BK-260607-A3X9',
    user_id             BIGINT          NOT NULL COMMENT 'Tourist who made the booking',
    tour_package_id     BIGINT          NOT NULL,
    tour_date           DATE            NOT NULL COMMENT 'Scheduled tour date',
    number_of_people    INT             NOT NULL,
    total_price         DECIMAL(10,2)   NOT NULL,
    status              ENUM('pending','confirmed','in_progress','completed','cancelled','no_show')
                                        NOT NULL DEFAULT 'pending',
    payment_status      ENUM('unpaid','paid','refunded')
                                        NOT NULL DEFAULT 'unpaid',
    special_requests    TEXT            NULL,
    created_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_bookings_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_bookings_package
        FOREIGN KEY (tour_package_id) REFERENCES tour_packages(id)
        ON DELETE RESTRICT ON UPDATE CASCADE,

    INDEX idx_bookings_ref (booking_ref),
    INDEX idx_bookings_user (user_id),
    INDEX idx_bookings_package (tour_package_id),
    INDEX idx_bookings_date (tour_date),
    INDEX idx_bookings_status (status),
    INDEX idx_bookings_payment (payment_status)
) ENGINE=InnoDB;

-- ============================================================
-- 6. BOOKING PARTICIPANTS — Individual tourists in a booking
-- ============================================================
CREATE TABLE booking_participants (
    id              BIGINT          AUTO_INCREMENT PRIMARY KEY,
    booking_id      BIGINT          NOT NULL,
    full_name       VARCHAR(150)    NOT NULL,
    age             TINYINT         NULL,
    id_type         VARCHAR(50)     NULL COMMENT 'passport, national_id, driving_license',
    id_number       VARCHAR(100)    NULL,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_participants_booking
        FOREIGN KEY (booking_id) REFERENCES bookings(id)
        ON DELETE CASCADE ON UPDATE CASCADE,

    INDEX idx_participants_booking (booking_id)
) ENGINE=InnoDB;

-- ============================================================
-- 7. QR TICKETS — One QR per participant for guide scanning
-- ============================================================
CREATE TABLE qr_tickets (
    id              BIGINT          AUTO_INCREMENT PRIMARY KEY,
    participant_id  BIGINT          NOT NULL UNIQUE,
    booking_id      BIGINT          NOT NULL COMMENT 'Redundant for fast lookup without JOIN',
    qr_token        VARCHAR(64)     NOT NULL UNIQUE COMMENT 'Random hash embedded in QR',
    qr_image_url    VARCHAR(500)    NULL COMMENT 'Generated QR PNG path/URL',
    is_scanned      TINYINT(1)      NOT NULL DEFAULT 0,
    scanned_at      TIMESTAMP       NULL,
    scanned_by      BIGINT          NULL COMMENT 'Guide who scanned this ticket',
    expires_at      TIMESTAMP       NOT NULL COMMENT 'tour_date + 1 day',
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_qr_participant
        FOREIGN KEY (participant_id) REFERENCES booking_participants(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_qr_booking
        FOREIGN KEY (booking_id) REFERENCES bookings(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_qr_scanned_by
        FOREIGN KEY (scanned_by) REFERENCES users(id)
        ON DELETE SET NULL ON UPDATE CASCADE,

    INDEX idx_qr_token (qr_token),
    INDEX idx_qr_booking (booking_id),
    INDEX idx_qr_scanned (is_scanned)
) ENGINE=InnoDB;

-- ============================================================
-- 8. GUIDE ASSIGNMENTS — 1 guide per booking
-- ============================================================
CREATE TABLE guide_assignments (
    id              BIGINT      AUTO_INCREMENT PRIMARY KEY,
    booking_id      BIGINT      NOT NULL UNIQUE,
    guide_id        BIGINT      NOT NULL,
    status          ENUM('assigned','accepted','declined','completed')
                                NOT NULL DEFAULT 'assigned',
    notes           TEXT        NULL,
    assigned_at     TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_assignment_booking
        FOREIGN KEY (booking_id) REFERENCES bookings(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_assignment_guide
        FOREIGN KEY (guide_id) REFERENCES users(id)
        ON DELETE RESTRICT ON UPDATE CASCADE,

    INDEX idx_assignment_guide (guide_id),
    INDEX idx_assignment_guide_status (guide_id, status)
) ENGINE=InnoDB;

-- ============================================================
-- 9. TOUR PROGRESS — Per-spot completion tracking by guide
-- ============================================================
CREATE TABLE tour_progress (
    id              BIGINT      AUTO_INCREMENT PRIMARY KEY,
    booking_id      BIGINT      NOT NULL,
    spot_id         BIGINT      NOT NULL,
    status          ENUM('pending','in_progress','visited','skipped')
                                NOT NULL DEFAULT 'pending',
    started_at      TIMESTAMP   NULL,
    completed_at    TIMESTAMP   NULL,
    updated_by      BIGINT      NULL COMMENT 'Guide who updated this record',

    CONSTRAINT fk_progress_booking
        FOREIGN KEY (booking_id) REFERENCES bookings(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_progress_spot
        FOREIGN KEY (spot_id) REFERENCES tourist_spots(id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_progress_updated_by
        FOREIGN KEY (updated_by) REFERENCES users(id)
        ON DELETE SET NULL ON UPDATE CASCADE,

    UNIQUE INDEX idx_progress_booking_spot (booking_id, spot_id)
) ENGINE=InnoDB;

-- ============================================================
-- 10. NOTIFICATIONS — Push & in-app notifications
-- ============================================================
CREATE TABLE notifications (
    id              BIGINT          AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT          NULL COMMENT 'NULL = broadcast to all',
    type            ENUM('booking_confirmed','guide_assigned','tour_reminder',
                         'tour_started','tour_completed','promo','system')
                                    NOT NULL,
    title           VARCHAR(200)    NOT NULL,
    body            TEXT            NULL,
    is_read         TINYINT(1)      NOT NULL DEFAULT 0,
    read_at         TIMESTAMP       NULL,
    metadata        JSON            NULL COMMENT 'Extra payload e.g. booking_ref, deep-link',
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_notification_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE ON UPDATE CASCADE,

    INDEX idx_notif_user_unread (user_id, is_read),
    INDEX idx_notif_created (created_at)
) ENGINE=InnoDB;

-- ============================================================
-- 11. REVIEWS — Post-tour ratings & feedback
-- ============================================================
CREATE TABLE reviews (
    id              BIGINT          AUTO_INCREMENT PRIMARY KEY,
    booking_id      BIGINT          NOT NULL UNIQUE COMMENT 'One review per booking',
    user_id         BIGINT          NOT NULL COMMENT 'Tourist who reviewed',
    tour_package_id BIGINT          NOT NULL,
    guide_id        BIGINT          NULL,
    rating          TINYINT         NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment         TEXT            NULL,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_review_booking
        FOREIGN KEY (booking_id) REFERENCES bookings(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_review_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_review_package
        FOREIGN KEY (tour_package_id) REFERENCES tour_packages(id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_review_guide
        FOREIGN KEY (guide_id) REFERENCES users(id)
        ON DELETE SET NULL ON UPDATE CASCADE,

    INDEX idx_review_package (tour_package_id),
    INDEX idx_review_guide (guide_id),
    INDEX idx_review_rating (rating)
) ENGINE=InnoDB;

-- ============================================================
-- TRIGGER: Auto-populate tour_progress rows when booking is confirmed
-- Insert one row per spot in the tour package
-- ============================================================
DELIMITER $$

CREATE TRIGGER trg_booking_confirmed_progress
AFTER UPDATE ON bookings
FOR EACH ROW
BEGIN
    IF NEW.status = 'confirmed' AND OLD.status != 'confirmed' THEN
        INSERT INTO tour_progress (booking_id, spot_id, status)
        SELECT NEW.id, tps.spot_id, 'pending'
        FROM tour_package_spots tps
        WHERE tps.tour_package_id = NEW.tour_package_id
        ORDER BY tps.visit_order;
    END IF;
END$$

DELIMITER ;

-- ============================================================
-- TRIGGER: Auto-set tour_progress.started_at on first 'in_progress'
-- ============================================================
DELIMITER $$

CREATE TRIGGER trg_progress_started_at
BEFORE UPDATE ON tour_progress
FOR EACH ROW
BEGIN
    IF NEW.status = 'in_progress' AND OLD.status != 'in_progress' AND OLD.started_at IS NULL THEN
        SET NEW.started_at = NOW();
    END IF;
END$$

DELIMITER ;

-- ============================================================
-- TRIGGER: Auto-set booking status to 'in_progress' when first
-- tour_progress spot is marked 'in_progress'
-- ============================================================
DELIMITER $$

CREATE TRIGGER trg_booking_in_progress
AFTER UPDATE ON tour_progress
FOR EACH ROW
BEGIN
    IF NEW.status = 'in_progress' AND OLD.status != 'in_progress' THEN
        UPDATE bookings
        SET status = 'in_progress'
        WHERE id = NEW.booking_id AND status = 'confirmed';
    END IF;
END$$

DELIMITER ;

-- ============================================================
-- TRIGGER: Auto-set booking to 'completed' when all spots are 'visited' or 'skipped'
-- ============================================================
DELIMITER $$

CREATE TRIGGER trg_booking_completed
AFTER UPDATE ON tour_progress
FOR EACH ROW
BEGIN
    DECLARE total_spots   INT;
    DECLARE done_spots    INT;

    IF NEW.status IN ('visited','skipped') AND OLD.status NOT IN ('visited','skipped') THEN
        SELECT COUNT(*) INTO total_spots
        FROM tour_progress
        WHERE booking_id = NEW.booking_id;

        SELECT COUNT(*) INTO done_spots
        FROM tour_progress
        WHERE booking_id = NEW.booking_id
          AND status IN ('visited','skipped');

        IF total_spots = done_spots THEN
            UPDATE bookings SET status = 'completed' WHERE id = NEW.booking_id;

            -- Mark guide assignment as completed as well
            UPDATE guide_assignments SET status = 'completed' WHERE booking_id = NEW.booking_id;
        END IF;
    END IF;
END$$

DELIMITER ;

-- ============================================================
-- SEED DATA — Sample tourist spots
-- ============================================================
INSERT INTO tourist_spots (name, slug, description, category, latitude, longitude, entry_fee) VALUES
('Sunset Beach',          'sunset-beach',          'Pristine white sand beach with crystal clear waters',     'beach',   18.2208, -63.0686, 5.00),
('Ancient Temple Ruins', 'ancient-temple-ruins',  'Centuries-old temple ruins with intricate carvings',      'temple',  18.2354, -63.0524, 10.00),
('Rainforest Trail',     'rainforest-trail',      'Guided trail through lush tropical rainforest',           'nature',  18.2100, -63.0400, 0.00),
('Marine Museum',        'marine-museum',         'Interactive museum showcasing marine life and history',    'museum',  18.2275, -63.0550, 8.00),
('Mountain Peak Vista',  'mountain-peak-vista',   'Challenging hike with panoramic island views at the top', 'nature',  18.2000, -63.0800, 0.00);

-- ============================================================
-- SAMPLE ANALYTICS QUERIES (reference — not executed)
-- ============================================================

-- -- Daily bookings & revenue
-- SELECT COUNT(*) AS total_bookings, COALESCE(SUM(total_price), 0) AS revenue
-- FROM bookings
-- WHERE DATE(created_at) = CURDATE() AND payment_status = 'paid';
--
-- -- Guide workload
-- SELECT ga.guide_id, u.full_name, COUNT(*) AS active_tours
-- FROM guide_assignments ga
-- JOIN users u ON u.id = ga.guide_id
-- WHERE ga.status IN ('accepted','assigned')
-- GROUP BY ga.guide_id, u.full_name;
--
-- -- Most popular spots
-- SELECT ts.id, ts.name, COUNT(DISTINCT b.id) AS booking_count
-- FROM tourist_spots ts
-- JOIN tour_package_spots tps ON tps.spot_id = ts.id
-- JOIN bookings b ON b.tour_package_id = tps.tour_package_id AND b.status != 'cancelled'
-- GROUP BY ts.id, ts.name
-- ORDER BY booking_count DESC
-- LIMIT 10;
--
-- -- Cancellation rate
-- SELECT
--     (SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) / COUNT(*)) * 100 AS cancellation_pct
-- FROM bookings
-- WHERE tour_date BETWEEN DATE_SUB(CURDATE(), INTERVAL 30 DAY) AND CURDATE();
--
-- -- Monthly revenue trend
-- SELECT DATE_FORMAT(created_at, '%Y-%m') AS month, SUM(total_price) AS revenue
-- FROM bookings
-- WHERE payment_status = 'paid'
-- GROUP BY month
-- ORDER BY month DESC
-- LIMIT 12;