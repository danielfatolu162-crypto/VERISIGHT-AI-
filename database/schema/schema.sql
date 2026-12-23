-- ==========================================
-- VeriSight AI Database Schema
-- ==========================================

-- Delete old tables if they exist
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS support_tickets CASCADE;
DROP TABLE IF EXISTS contact_messages CASCADE;
DROP TABLE IF EXISTS subscriptions CASCADE;
DROP TABLE IF EXISTS scan_history CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ==========================================
-- USERS TABLE
-- ==========================================

CREATE TABLE users (
    id SERIAL PRIMARY KEY,

    fullname VARCHAR(100) NOT NULL,

    email VARCHAR(150) UNIQUE NOT NULL,

    password TEXT NOT NULL,

    profile_picture TEXT DEFAULT '',

    plan VARCHAR(30) DEFAULT 'Free',

    is_verified BOOLEAN DEFAULT FALSE,

    verification_token TEXT,

    reset_token TEXT,

    reset_token_expiry TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- SCAN HISTORY
-- ==========================================

CREATE TABLE scan_history (

    id SERIAL PRIMARY KEY,

    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,

    file_name TEXT NOT NULL,

    file_type VARCHAR(20) NOT NULL,

    prediction VARCHAR(100),

    confidence DECIMAL(5,2),

    status VARCHAR(30) DEFAULT 'Completed',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

);

-- ==========================================
-- SUBSCRIPTIONS
-- ==========================================

CREATE TABLE subscriptions (

    id SERIAL PRIMARY KEY,

    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,

    plan VARCHAR(30) NOT NULL,

    amount DECIMAL(10,2),

    payment_status VARCHAR(30) DEFAULT 'Pending',

    start_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    expiry_date TIMESTAMP

);

-- ==========================================
-- CONTACT MESSAGES
-- ==========================================

CREATE TABLE contact_messages (

    id SERIAL PRIMARY KEY,

    name VARCHAR(100),

    email VARCHAR(150),

    subject VARCHAR(255),

    message TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

);

-- ==========================================
-- SUPPORT TICKETS
-- ==========================================

CREATE TABLE support_tickets (

    id SERIAL PRIMARY KEY,

    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,

    title VARCHAR(255),

    description TEXT,

    status VARCHAR(30) DEFAULT 'Open',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

);

-- ==========================================
-- NOTIFICATIONS
-- ==========================================

CREATE TABLE notifications (

    id SERIAL PRIMARY KEY,

    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,

    title VARCHAR(255),

    message TEXT,

    is_read BOOLEAN DEFAULT FALSE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

);

-- ==========================================
-- END OF SCHEMA
-- ==========================================