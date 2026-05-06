-- =============================================
-- CAFE DENTZ - Database Schema
-- MySQL / MariaDB Compatible
-- Import via phpMyAdmin (XAMPP)
-- =============================================

CREATE DATABASE IF NOT EXISTS `cafe_dentz` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `cafe_dentz`;

-- =============================================
-- DROP EXISTING TABLES (urutan sesuai FK)
-- =============================================
DROP TABLE IF EXISTS `payments`;
DROP TABLE IF EXISTS `order_items`;
DROP TABLE IF EXISTS `orders`;
DROP TABLE IF EXISTS `menu_items`;
DROP TABLE IF EXISTS `categories`;
DROP TABLE IF EXISTS `tables`;
DROP TABLE IF EXISTS `settings`;
DROP TABLE IF EXISTS `users`;

-- =============================================
-- TABEL: users
-- =============================================
CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `full_name` VARCHAR(100) NOT NULL,
  `role` ENUM('kasir', 'admin', 'developer', 'dapur') NOT NULL DEFAULT 'kasir',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =============================================
-- TABEL: categories
-- =============================================
CREATE TABLE `categories` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `description` TEXT,
  `icon` VARCHAR(50) DEFAULT '🍽️',
  `sort_order` INT DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =============================================
-- TABEL: menu_items
-- =============================================
CREATE TABLE `menu_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `category_id` INT NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `description` TEXT,
  `price` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `image` VARCHAR(255) DEFAULT NULL,
  `is_available` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =============================================
-- TABEL: tables (meja cafe)
-- =============================================
CREATE TABLE `tables` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `table_number` VARCHAR(10) NOT NULL UNIQUE,
  `capacity` INT NOT NULL DEFAULT 4,
  `status` ENUM('available', 'occupied', 'reserved') NOT NULL DEFAULT 'available',
  `qr_identifier` VARCHAR(50) NOT NULL UNIQUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =============================================
-- TABEL: orders
-- =============================================
CREATE TABLE `orders` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_number` VARCHAR(20) NOT NULL UNIQUE,
  `table_id` INT DEFAULT NULL,
  `order_type` ENUM('dine_in', 'take_away') NOT NULL DEFAULT 'dine_in',
  `customer_name` VARCHAR(100) DEFAULT 'Customer',
  `status` ENUM('pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
  `subtotal` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `tax` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `total` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `notes` TEXT,
  `cashier_id` INT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`table_id`) REFERENCES `tables`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`cashier_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- =============================================
-- TABEL: order_items
-- =============================================
CREATE TABLE `order_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NOT NULL,
  `menu_item_id` INT NOT NULL,
  `menu_item_name` VARCHAR(150) NOT NULL,
  `quantity` INT NOT NULL DEFAULT 1,
  `price` DECIMAL(12,2) NOT NULL,
  `subtotal` DECIMAL(12,2) NOT NULL,
  `notes` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`menu_item_id`) REFERENCES `menu_items`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =============================================
-- TABEL: payments
-- =============================================
CREATE TABLE `payments` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NOT NULL UNIQUE,
  `payment_method` ENUM('tunai', 'non_tunai') NOT NULL,
  `payment_detail` VARCHAR(50) DEFAULT NULL,
  `amount_due` DECIMAL(12,2) NOT NULL,
  `amount_paid` DECIMAL(12,2) NOT NULL,
  `change_amount` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `cashier_id` INT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`cashier_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- =============================================
-- TABEL: settings
-- =============================================
CREATE TABLE `settings` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `setting_key` VARCHAR(50) NOT NULL UNIQUE,
  `setting_value` TEXT,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =============================================
-- SEED DATA
-- =============================================

-- Default Settings
INSERT INTO `settings` (`setting_key`, `setting_value`) VALUES
('cafe_name', 'Cafe Dentz'),
('cafe_address', 'Jl. Contoh No. 123, Kota'),
('cafe_phone', '08123456789'),
('cafe_tax_percent', '0'),
('cafe_currency', 'IDR');

-- Default Users (password di-hash dengan bcrypt: username!@#$%password)
-- admin / admin123 => hash dari "admin!@#$%admin123"
-- kasir / kasir123 => hash dari "kasir!@#$%kasir123"
-- developer / dev123 => hash dari "developer!@#$%dev123"
INSERT INTO `users` (`username`, `password`, `full_name`, `role`) VALUES
('admin', '$2b$10$0CraFfpA1MAJmxeYt8ltEOEpB3M.WSWwURKtaoHCNe1UERLYIfeuy', 'Administrator', 'admin'),
('kasir', '$2b$10$xNwY6hLgkW5bympdsGecru2amTc.CBlGjrvjQPoyZuKoOUTIreo46', 'Kasir Utama', 'kasir'),
('developer', '$2b$10$voPeBqIkgAoRRw661s73AuLQg378ypPoGCTgqVBm.QvUK1hG6B6b6', 'Developer', 'developer'),
('dapur', '$2b$10$yJ67tuLqy8FFE6na2A62ee/BDbnLooOM0lXoDP8VUO5yl4qBLkW2u', 'Staf Dapur', 'dapur');

-- Default Categories
INSERT INTO `categories` (`name`, `description`, `icon`, `sort_order`) VALUES
('Makanan', 'Berbagai macam makanan lezat', '🍔', 1),
('Minuman', 'Minuman segar dan hangat', '☕', 2),
('Snack', 'Camilan ringan', '🍿', 3),
('Dessert', 'Makanan penutup manis', '🍰', 4);

-- Default Menu Items
INSERT INTO `menu_items` (`category_id`, `name`, `description`, `price`, `is_available`) VALUES
(1, 'Nasi Goreng Spesial', 'Nasi goreng dengan telur, ayam, dan sayuran segar', 25000, 1),
(1, 'Mie Goreng', 'Mie goreng pedas dengan topping lengkap', 22000, 1),
(1, 'Ayam Bakar', 'Ayam bakar bumbu kecap dengan lalapan', 30000, 1),
(1, 'Burger Classic', 'Burger daging sapi dengan keju dan sayuran', 35000, 1),
(2, 'Kopi Latte', 'Espresso dengan susu segar', 18000, 1),
(2, 'Americano', 'Espresso klasik dengan air panas', 15000, 1),
(2, 'Es Teh Manis', 'Teh manis dingin segar', 8000, 1),
(2, 'Jus Jeruk', 'Jus jeruk segar tanpa pengawet', 12000, 1),
(3, 'French Fries', 'Kentang goreng renyah dengan saus', 15000, 1),
(3, 'Roti Bakar', 'Roti bakar dengan selai dan mentega', 12000, 1),
(4, 'Pancake', 'Pancake fluffy dengan maple syrup', 20000, 1),
(4, 'Brownies', 'Brownies coklat lembut dan kaya rasa', 18000, 1);

-- Default Tables
INSERT INTO `tables` (`table_number`, `capacity`, `status`, `qr_identifier`) VALUES
('T01', 2, 'available', 'table-001'),
('T02', 2, 'available', 'table-002'),
('T03', 4, 'available', 'table-003'),
('T04', 4, 'available', 'table-004'),
('T05', 6, 'available', 'table-005'),
('T06', 6, 'available', 'table-006'),
('T07', 4, 'available', 'table-007'),
('T08', 8, 'available', 'table-008');
