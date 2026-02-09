-- =====================================================
-- EXPENSE TRACKER DATABASE SCHEMA
-- MySQL Database Script
-- =====================================================

-- Xóa database nếu tồn tại và tạo mới
DROP DATABASE IF EXISTS expense_db;
CREATE DATABASE expense_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE expense_db;

-- =====================================================
-- TABLE: users
-- Thông tin người dùng
-- =====================================================
CREATE TABLE users (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    email_verified_at TIMESTAMP NULL,
    password VARCHAR(255) NOT NULL,
    avatar VARCHAR(500) NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    remember_token VARCHAR(100) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_email (email),
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE: categories
-- Danh mục thu chi
-- =====================================================
CREATE TABLE categories (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NULL,
    name VARCHAR(255) NOT NULL,
    type ENUM('income', 'expense') NOT NULL,
    icon VARCHAR(100) DEFAULT '📁',
    color VARCHAR(20) DEFAULT '#6366f1',
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_user_id (user_id),
    INDEX idx_type (type),
    CONSTRAINT fk_categories_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE: wallets
-- Ví / Tài khoản
-- =====================================================
CREATE TABLE wallets (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    name VARCHAR(255) NOT NULL,
    type ENUM('cash', 'bank', 'e_wallet', 'credit_card', 'other') DEFAULT 'cash',
    balance DECIMAL(15, 2) DEFAULT 0.00,
    icon VARCHAR(100) DEFAULT '💰',
    color VARCHAR(20) DEFAULT '#10b981',
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_user_id (user_id),
    INDEX idx_type (type),
    CONSTRAINT fk_wallets_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE: transactions
-- Giao dịch thu chi
-- =====================================================
CREATE TABLE transactions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    wallet_id BIGINT UNSIGNED NOT NULL,
    category_id BIGINT UNSIGNED NOT NULL,
    type ENUM('income', 'expense') NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    description TEXT NULL,
    transaction_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_user_id (user_id),
    INDEX idx_wallet_id (wallet_id),
    INDEX idx_category_id (category_id),
    INDEX idx_type (type),
    INDEX idx_transaction_date (transaction_date),
    INDEX idx_user_date (user_id, transaction_date),
    CONSTRAINT fk_transactions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_transactions_wallet FOREIGN KEY (wallet_id) REFERENCES wallets(id) ON DELETE CASCADE,
    CONSTRAINT fk_transactions_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE: transfers
-- Chuyển tiền giữa các ví
-- =====================================================
CREATE TABLE transfers (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    from_wallet_id BIGINT UNSIGNED NOT NULL,
    to_wallet_id BIGINT UNSIGNED NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    description TEXT NULL,
    transfer_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_user_id (user_id),
    INDEX idx_from_wallet (from_wallet_id),
    INDEX idx_to_wallet (to_wallet_id),
    CONSTRAINT fk_transfers_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_transfers_from_wallet FOREIGN KEY (from_wallet_id) REFERENCES wallets(id) ON DELETE CASCADE,
    CONSTRAINT fk_transfers_to_wallet FOREIGN KEY (to_wallet_id) REFERENCES wallets(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE: budgets
-- Ngân sách
-- =====================================================
CREATE TABLE budgets (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    category_id BIGINT UNSIGNED NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    period ENUM('daily', 'weekly', 'monthly', 'yearly') DEFAULT 'monthly',
    start_date DATE NOT NULL,
    end_date DATE NULL,
    notify_at_percent INT DEFAULT 80,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_user_id (user_id),
    INDEX idx_category_id (category_id),
    INDEX idx_is_active (is_active),
    CONSTRAINT fk_budgets_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_budgets_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE: reminders
-- Nhắc nhở định kỳ
-- =====================================================
CREATE TABLE reminders (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    title VARCHAR(255) NOT NULL,
    amount DECIMAL(15, 2) NULL,
    category_id BIGINT UNSIGNED NULL,
    wallet_id BIGINT UNSIGNED NULL,
    type ENUM('income', 'expense') DEFAULT 'expense',
    recurrence ENUM('once', 'daily', 'weekly', 'monthly', 'yearly') DEFAULT 'monthly',
    next_reminder_date DATE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_user_id (user_id),
    INDEX idx_next_date (next_reminder_date),
    INDEX idx_is_active (is_active),
    CONSTRAINT fk_reminders_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_reminders_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    CONSTRAINT fk_reminders_wallet FOREIGN KEY (wallet_id) REFERENCES wallets(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE: sessions (Laravel Session Driver)
-- =====================================================
CREATE TABLE sessions (
    id VARCHAR(255) PRIMARY KEY,
    user_id BIGINT UNSIGNED NULL,
    ip_address VARCHAR(45) NULL,
    user_agent TEXT NULL,
    payload LONGTEXT NOT NULL,
    last_activity INT NOT NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_last_activity (last_activity)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE: password_reset_tokens
-- =====================================================
CREATE TABLE password_reset_tokens (
    email VARCHAR(255) PRIMARY KEY,
    token VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE: cache
-- =====================================================
CREATE TABLE cache (
    `key` VARCHAR(255) PRIMARY KEY,
    value MEDIUMTEXT NOT NULL,
    expiration INT NOT NULL,
    INDEX idx_expiration (expiration)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE cache_locks (
    `key` VARCHAR(255) PRIMARY KEY,
    owner VARCHAR(255) NOT NULL,
    expiration INT NOT NULL,
    INDEX idx_expiration (expiration)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE: jobs, job_batches, failed_jobs
-- =====================================================
CREATE TABLE jobs (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    queue VARCHAR(255) NOT NULL,
    payload LONGTEXT NOT NULL,
    attempts TINYINT UNSIGNED NOT NULL,
    reserved_at INT UNSIGNED NULL,
    available_at INT UNSIGNED NOT NULL,
    created_at INT UNSIGNED NOT NULL,
    INDEX idx_queue (queue)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE job_batches (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    total_jobs INT NOT NULL,
    pending_jobs INT NOT NULL,
    failed_jobs INT NOT NULL,
    failed_job_ids LONGTEXT NOT NULL,
    options MEDIUMTEXT NULL,
    cancelled_at INT NULL,
    created_at INT NOT NULL,
    finished_at INT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE failed_jobs (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    uuid VARCHAR(255) NOT NULL UNIQUE,
    connection TEXT NOT NULL,
    queue TEXT NOT NULL,
    payload LONGTEXT NOT NULL,
    exception LONGTEXT NOT NULL,
    failed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE: personal_access_tokens (for Sanctum)
-- =====================================================
CREATE TABLE personal_access_tokens (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    tokenable_type VARCHAR(255) NOT NULL,
    tokenable_id BIGINT UNSIGNED NOT NULL,
    name VARCHAR(255) NOT NULL,
    token VARCHAR(64) NOT NULL UNIQUE,
    abilities TEXT NULL,
    last_used_at TIMESTAMP NULL,
    expires_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_tokenable (tokenable_type, tokenable_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- INSERT DEFAULT CATEGORIES
-- Danh mục mặc định
-- =====================================================
INSERT INTO categories (user_id, name, type, icon, color, is_default) VALUES
-- Chi tiêu (Expense)
(NULL, 'Ăn uống', 'expense', '🍜', '#ef4444', TRUE),
(NULL, 'Đi lại', 'expense', '🚗', '#f97316', TRUE),
(NULL, 'Mua sắm', 'expense', '🛒', '#eab308', TRUE),
(NULL, 'Giải trí', 'expense', '🎮', '#22c55e', TRUE),
(NULL, 'Sức khỏe', 'expense', '💊', '#06b6d4', TRUE),
(NULL, 'Hóa đơn', 'expense', '📄', '#8b5cf6', TRUE),
(NULL, 'Giáo dục', 'expense', '📚', '#ec4899', TRUE),
(NULL, 'Khác', 'expense', '📦', '#6b7280', TRUE),
-- Thu nhập (Income)
(NULL, 'Lương', 'income', '💵', '#10b981', TRUE),
(NULL, 'Thưởng', 'income', '🎁', '#14b8a6', TRUE),
(NULL, 'Đầu tư', 'income', '📈', '#6366f1', TRUE),
(NULL, 'Kinh doanh', 'income', '💼', '#8b5cf6', TRUE),
(NULL, 'Khác', 'income', '💰', '#6b7280', TRUE);

-- =====================================================
-- INSERT SAMPLE ADMIN USER
-- User admin mẫu (password: admin123)
-- =====================================================
INSERT INTO users (name, email, password, role, email_verified_at) VALUES
('Admin', 'admin@expense.com', '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', NOW());

-- Sample user (password: password)
INSERT INTO users (name, email, password, role, email_verified_at) VALUES
('Nguyen Van A', 'user@expense.com', '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user', NOW());

-- User for UI Demo (password: password)
INSERT INTO users (name, email, password, role, email_verified_at) VALUES
('Đài Đỗ Anh', 'admin153@gmail.com', '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user', NOW());

-- =====================================================
-- INSERT SAMPLE WALLETS FOR DEMO USER
-- =====================================================
INSERT INTO wallets (user_id, name, type, balance, icon, color, is_default) VALUES
(2, 'Tiền mặt', 'cash', 5000000.00, '💵', '#10b981', TRUE),
(2, 'Ngân hàng VCB', 'bank', 15000000.00, '🏦', '#6366f1', FALSE),
(2, 'MoMo', 'e_wallet', 2500000.00, '📱', '#ec4899', FALSE),
(3, 'Ví chính', 'cash', 15000000.00, '💰', '#10b981', TRUE),
(3, 'Thẻ tín dụng', 'credit_card', -2000000.00, '💳', '#f59e0b', FALSE);

-- =====================================================
-- INSERT SAMPLE TRANSACTIONS FOR DEMO
-- Multi-month data for rich charts
-- =====================================================
INSERT INTO transactions (user_id, wallet_id, category_id, type, amount, description, transaction_date) VALUES
-- Yesterday
(2, 1, 1, 'expense', 150000, 'Ăn trưa với đồng nghiệp', DATE_SUB(CURDATE(), INTERVAL 1 DAY)),
(2, 1, 2, 'expense', 50000, 'Grab đi làm', DATE_SUB(CURDATE(), INTERVAL 1 DAY)),
(2, 2, 3, 'expense', 1200000, 'Mua giày mới', DATE_SUB(CURDATE(), INTERVAL 1 DAY)),
(3, 4, 1, 'expense', 250000, 'Ăn tối King BBQ', DATE_SUB(CURDATE(), INTERVAL 1 DAY)),
(3, 4, 2, 'expense', 50000, 'Xăng xe', DATE_SUB(CURDATE(), INTERVAL 1 DAY)),
-- Last week
(2, 2, 6, 'expense', 1500000, 'Tiền điện tháng này', DATE_SUB(CURDATE(), INTERVAL 3 DAY)),
(2, 1, 1, 'expense', 250000, 'Cơm tối gia đình', DATE_SUB(CURDATE(), INTERVAL 4 DAY)),
(2, 2, 10, 'income', 2000000, 'Thưởng dự án', DATE_SUB(CURDATE(), INTERVAL 5 DAY)),
(2, 3, 4, 'expense', 350000, 'Nạp game', DATE_SUB(CURDATE(), INTERVAL 6 DAY)),
(2, 1, 1, 'expense', 85000, 'Cà phê sáng', DATE_SUB(CURDATE(), INTERVAL 7 DAY)),
-- Last 2 weeks
(2, 2, 7, 'expense', 500000, 'Mua sách học React', DATE_SUB(CURDATE(), INTERVAL 10 DAY)),
(2, 2, 9, 'income', 15000000, 'Lương tháng hiện tại', DATE_SUB(CURDATE(), INTERVAL 12 DAY)),
(2, 3, 3, 'expense', 450000, 'Mua sắm Guardian', DATE_SUB(CURDATE(), INTERVAL 14 DAY)),
-- Last 3 weeks
(2, 2, 5, 'expense', 300000, 'Mua thuốc', DATE_SUB(CURDATE(), INTERVAL 18 DAY)),
(2, 1, 1, 'expense', 120000, 'Bún bò Huế', DATE_SUB(CURDATE(), INTERVAL 20 DAY)),
(2, 3, 11, 'income', 500000, 'Bán đồ cũ', DATE_SUB(CURDATE(), INTERVAL 22 DAY)),
-- Last month
(2, 2, 6, 'expense', 350000, 'Tiền nước tháng trước', DATE_SUB(CURDATE(), INTERVAL 25 DAY)),
(2, 1, 2, 'expense', 200000, 'Đổ xăng xe', DATE_SUB(CURDATE(), INTERVAL 28 DAY)),
(2, 1, 1, 'expense', 95000, 'Phở sáng', DATE_SUB(CURDATE(), INTERVAL 30 DAY));

-- =====================================================
-- INSERT SAMPLE BUDGET FOR DEMO
-- =====================================================
INSERT INTO budgets (user_id, category_id, amount, period, start_date, notify_at_percent) VALUES
-- Eating: 3M, spent 695k (~23%)
(2, 1, 3000000, 'monthly', DATE_FORMAT(CURDATE(), '%Y-%m-01'), 80),
-- Transport: 1M, spent 250k (~25%)
(2, 2, 1000000, 'monthly', DATE_FORMAT(CURDATE(), '%Y-%m-01'), 80),
-- Shopping: 2M, spent 1.65M (~82%) - Will show warning
(2, 3, 2000000, 'monthly', DATE_FORMAT(CURDATE(), '%Y-%m-01'), 80),
-- Bills: 2M, spent 1.85M (~92.5%) - Critical
(2, 6, 2000000, 'monthly', DATE_FORMAT(CURDATE(), '%Y-%m-01'), 90);

-- =====================================================
-- INSERT SAMPLE REMINDERS FOR DEMO
-- =====================================================
INSERT INTO reminders (user_id, title, amount, category_id, wallet_id, type, recurrence, next_reminder_date) VALUES
-- Active and upcoming
(2, 'Tiền thuê nhà', 5000000, 6, 2, 'expense', 'monthly', DATE_ADD(DATE_FORMAT(CURDATE(), '%Y-%m-01'), INTERVAL 1 MONTH)),
(2, 'Internet Viettel', 220000, 6, 2, 'expense', 'monthly', DATE_ADD(CURDATE(), INTERVAL 5 DAY)),
(2, 'Netflix Premium', 260000, 4, 3, 'expense', 'monthly', DATE_ADD(CURDATE(), INTERVAL 2 DAY)),
-- Overdue reminder
(2, 'Thay nhớt xe', 150000, 2, 1, 'expense', 'once', DATE_SUB(CURDATE(), INTERVAL 2 DAY)),
-- Income reminder
(2, 'Lương Freelance', 5000000, 12, 2, 'income', 'monthly', DATE_ADD(CURDATE(), INTERVAL 10 DAY));

-- =====================================================
-- END OF SCRIPT
-- =====================================================