
-- ==========================================
-- Q&N STORE - DATABASE SEED
-- Shop thoi trang nam
-- MySQL
-- ==========================================

SET NAMES utf8mb4;
START TRANSACTION;

-- ==========================================
-- 1. USERS (3 USER)
-- ==========================================

INSERT INTO users
(id, name, email, email_verified, image, password_hash, role, created_at, updated_at)
VALUES
('usr_001', 'Nguyễn Minh Anh', 'minhanh@example.com', NULL, NULL, NULL, 'USER', NOW(), NOW()),
('usr_002', 'Trần Quốc Bảo', 'quocbao@example.com', NULL, NULL, NULL, 'USER', NOW(), NOW()),
('usr_003', 'Lê Hoàng Nam', 'hoangnam@example.com', NULL, NULL, NULL, 'USER', NOW(), NOW());

-- ==========================================
-- 2. CATEGORIES (6 DANH MUC)
-- ==========================================

INSERT INTO categories
(id, name, slug, created_at, updated_at)
VALUES
('cat_polo', 'Áo polo', 'ao-polo', NOW(), NOW()),
('cat_khoac', 'Áo khoác', 'ao-khoac', NOW(), NOW()),
('cat_somi', 'Áo sơ mi', 'ao-so-mi', NOW(), NOW()),
('cat_phong', 'Áo phông', 'ao-phong', NOW(), NOW()),
('cat_thun', 'Áo thun', 'ao-thun', NOW(), NOW()),
('cat_phukien', 'Phụ kiện', 'phu-kien', NOW(), NOW());

-- ==========================================
-- 3. PRODUCTS (20 SAN PHAM)
-- ==========================================

INSERT INTO products
(id, name, description, price, sale_percent, sale_start_at, sale_end_at, image_url, created_at, updated_at, category_id)
VALUES

-- AO POLO
('prd_001', 'Áo Polo Nam Basic Trắng', 'Áo polo cotton nam form regular.', 289000, 10, NOW(), '2027-01-31', 'https://images.unsplash.com/photo-1625910513413-5fc45e6d6f2a', NOW(), NOW(), 'cat_polo'),

('prd_002', 'Áo Polo Nam Basic Đen', 'Áo polo nam tối giản, dễ phối đồ.', 289000, NULL, NULL, NULL, 'https://images.unsplash.com/photo-1625910513413-5fc45e6d6f2a', NOW(), NOW(), 'cat_polo'),

('prd_003', 'Áo Polo Nam Xanh Navy', 'Áo polo xanh navy thanh lịch.', 319000, 5, NOW(), '2027-01-31', 'https://images.unsplash.com/photo-1625910513413-5fc45e6d6f2a', NOW(), NOW(), 'cat_polo'),

('prd_004', 'Áo Polo Nam Phối Viền', 'Áo polo thiết kế phối viền cổ.', 339000, NULL, NULL, NULL, 'https://images.unsplash.com/photo-1625910513413-5fc45e6d6f2a', NOW(), NOW(), 'cat_polo'),

-- AO KHOAC
('prd_005', 'Áo Khoác Bomber Nam Đen', 'Áo khoác bomber phong cách trẻ trung.', 599000, 10, NOW(), '2027-01-31', 'https://images.unsplash.com/photo-1551028719-00167b16eac5', NOW(), NOW(), 'cat_khoac'),

('prd_006', 'Áo Khoác Denim Xanh', 'Áo khoác denim nam cá tính.', 649000, NULL, NULL, NULL, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea', NOW(), NOW(), 'cat_khoac'),

('prd_007', 'Áo Khoác Gió Nam Xám', 'Áo khoác gió nhẹ, tiện dụng.', 459000, 8, NOW(), '2027-01-31', 'https://images.unsplash.com/photo-1544923246-77307dd654cb', NOW(), NOW(), 'cat_khoac'),

('prd_008', 'Áo Khoác Kaki Nam Be', 'Áo khoác kaki form đứng.', 679000, NULL, NULL, NULL, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea', NOW(), NOW(), 'cat_khoac'),

-- AO SO MI
('prd_009', 'Áo Sơ Mi Oxford Trắng', 'Áo sơ mi Oxford nam thanh lịch.', 399000, 10, NOW(), '2027-01-31', 'https://images.unsplash.com/photo-1596755389378-c31d21fd1273', NOW(), NOW(), 'cat_somi'),

('prd_010', 'Áo Sơ Mi Linen Xanh Nhạt', 'Áo sơ mi linen thoáng mát.', 429000, NULL, NULL, NULL, 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf', NOW(), NOW(), 'cat_somi'),

('prd_011', 'Áo Sơ Mi Caro Nâu', 'Áo sơ mi họa tiết caro.', 379000, 5, NOW(), '2027-01-31', 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10', NOW(), NOW(), 'cat_somi'),

('prd_012', 'Áo Sơ Mi Denim Xanh', 'Áo sơ mi denim nam cá tính.', 459000, NULL, NULL, NULL, 'https://images.unsplash.com/photo-1603252109303-2751441dd157', NOW(), NOW(), 'cat_somi'),

-- AO PHONG
('prd_013', 'Áo Phông Nam In Chữ Trắng', 'Áo phông cotton in chữ.', 229000, 10, NOW(), '2027-01-31', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab', NOW(), NOW(), 'cat_phong'),

('prd_014', 'Áo Phông Oversize Be', 'Áo phông oversize phong cách streetwear.', 259000, NULL, NULL, NULL, 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c', NOW(), NOW(), 'cat_phong'),

('prd_015', 'Áo Phông Graphic Đen', 'Áo phông graphic cá tính.', 279000, 5, NOW(), '2027-01-31', 'https://images.unsplash.com/photo-1503341504253-dff4815485f1', NOW(), NOW(), 'cat_phong'),

-- AO THUN
('prd_016', 'Áo Thun Cotton Trơn Xám', 'Áo thun cotton mềm mại.', 199000, NULL, NULL, NULL, 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab', NOW(), NOW(), 'cat_thun'),

('prd_017', 'Áo Thun Cổ Tròn Xanh Rêu', 'Áo thun nam cổ tròn.', 219000, 10, NOW(), '2027-01-31', 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c', NOW(), NOW(), 'cat_thun'),

('prd_018', 'Áo Thun Raglan Trắng Đen', 'Áo thun raglan phối hai màu.', 249000, NULL, NULL, NULL, 'https://images.unsplash.com/photo-1503341504253-dff4815485f1', NOW(), NOW(), 'cat_thun'),

('prd_019', 'Áo Thun Dài Tay Nam Đen', 'Áo thun dài tay basic.', 269000, 5, NOW(), '2027-01-31', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab', NOW(), NOW(), 'cat_thun'),

('prd_020', 'Áo Thun Cổ Tim Trắng', 'Áo thun cổ tim cotton.', 209000, NULL, NULL, NULL, 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c', NOW(), NOW(), 'cat_thun');

-- ==========================================
-- 4. PRODUCT VARIANTS
-- 3 SIZE M, L, XL CHO MOI SAN PHAM
-- ==========================================

INSERT INTO product_variants
(id, product_id, size, color, sku, stock_quantity, price, created_at, updated_at)
VALUES

-- PRODUCT 001
('var_001_1', 'prd_001', 'M', 'Trắng', 'QN-001-M', 30, NULL, NOW(), NOW()),
('var_001_2', 'prd_001', 'L', 'Trắng', 'QN-001-L', 25, NULL, NOW(), NOW()),
('var_001_3', 'prd_001', 'XL', 'Trắng', 'QN-001-XL', 20, NULL, NOW(), NOW()),

-- PRODUCT 002
('var_002_1', 'prd_002', 'M', 'Đen', 'QN-002-M', 30, NULL, NOW(), NOW()),
('var_002_2', 'prd_002', 'L', 'Đen', 'QN-002-L', 25, NULL, NOW(), NOW()),
('var_002_3', 'prd_002', 'XL', 'Đen', 'QN-002-XL', 20, NULL, NOW(), NOW()),

-- PRODUCT 003
('var_003_1', 'prd_003', 'M', 'Xanh Navy', 'QN-003-M', 30, NULL, NOW(), NOW()),
('var_003_2', 'prd_003', 'L', 'Xanh Navy', 'QN-003-L', 25, NULL, NOW(), NOW()),
('var_003_3', 'prd_003', 'XL', 'Xanh Navy', 'QN-003-XL', 20, NULL, NOW(), NOW()),

-- PRODUCT 004
('var_004_1', 'prd_004', 'M', 'Trắng', 'QN-004-M', 30, NULL, NOW(), NOW()),
('var_004_2', 'prd_004', 'L', 'Trắng', 'QN-004-L', 25, NULL, NOW(), NOW()),
('var_004_3', 'prd_004', 'XL', 'Trắng', 'QN-004-XL', 20, NULL, NOW(), NOW()),

-- PRODUCT 005
('var_005_1', 'prd_005', 'M', 'Đen', 'QN-005-M', 30, NULL, NOW(), NOW()),
('var_005_2', 'prd_005', 'L', 'Đen', 'QN-005-L', 25, NULL, NOW(), NOW()),
('var_005_3', 'prd_005', 'XL', 'Đen', 'QN-005-XL', 20, NULL, NOW(), NOW()),

-- PRODUCT 006
('var_006_1', 'prd_006', 'M', 'Xanh Denim', 'QN-006-M', 30, NULL, NOW(), NOW()),
('var_006_2', 'prd_006', 'L', 'Xanh Denim', 'QN-006-L', 25, NULL, NOW(), NOW()),
('var_006_3', 'prd_006', 'XL', 'Xanh Denim', 'QN-006-XL', 20, NULL, NOW(), NOW()),

-- PRODUCT 007
('var_007_1', 'prd_007', 'M', 'Xám', 'QN-007-M', 30, NULL, NOW(), NOW()),
('var_007_2', 'prd_007', 'L', 'Xám', 'QN-007-L', 25, NULL, NOW(), NOW()),
('var_007_3', 'prd_007', 'XL', 'Xám', 'QN-007-XL', 20, NULL, NOW(), NOW()),

-- PRODUCT 008
('var_008_1', 'prd_008', 'M', 'Be', 'QN-008-M', 30, NULL, NOW(), NOW()),
('var_008_2', 'prd_008', 'L', 'Be', 'QN-008-L', 25, NULL, NOW(), NOW()),
('var_008_3', 'prd_008', 'XL', 'Be', 'QN-008-XL', 20, NULL, NOW(), NOW()),

-- PRODUCT 009
('var_009_1', 'prd_009', 'M', 'Trắng', 'QN-009-M', 30, NULL, NOW(), NOW()),
('var_009_2', 'prd_009', 'L', 'Trắng', 'QN-009-L', 25, NULL, NOW(), NOW()),
('var_009_3', 'prd_009', 'XL', 'Trắng', 'QN-009-XL', 20, NULL, NOW(), NOW()),

-- PRODUCT 010
('var_010_1', 'prd_010', 'M', 'Xanh Nhạt', 'QN-010-M', 30, NULL, NOW(), NOW()),
('var_010_2', 'prd_010', 'L', 'Xanh Nhạt', 'QN-010-L', 25, NULL, NOW(), NOW()),
('var_010_3', 'prd_010', 'XL', 'Xanh Nhạt', 'QN-010-XL', 20, NULL, NOW(), NOW()),

-- PRODUCT 011
('var_011_1', 'prd_011', 'M', 'Nâu', 'QN-011-M', 30, NULL, NOW(), NOW()),
('var_011_2', 'prd_011', 'L', 'Nâu', 'QN-011-L', 25, NULL, NOW(), NOW()),
('var_011_3', 'prd_011', 'XL', 'Nâu', 'QN-011-XL', 20, NULL, NOW(), NOW()),

-- PRODUCT 012
('var_012_1', 'prd_012', 'M', 'Xanh Denim', 'QN-012-M', 30, NULL, NOW(), NOW()),
('var_012_2', 'prd_012', 'L', 'Xanh Denim', 'QN-012-L', 25, NULL, NOW(), NOW()),
('var_012_3', 'prd_012', 'XL', 'Xanh Denim', 'QN-012-XL', 20, NULL, NOW(), NOW()),

-- PRODUCT 013
('var_013_1', 'prd_013', 'M', 'Trắng', 'QN-013-M', 30, NULL, NOW(), NOW()),
('var_013_2', 'prd_013', 'L', 'Trắng', 'QN-013-L', 25, NULL, NOW(), NOW()),
('var_013_3', 'prd_013', 'XL', 'Trắng', 'QN-013-XL', 20, NULL, NOW(), NOW()),

-- PRODUCT 014
('var_014_1', 'prd_014', 'M', 'Be', 'QN-014-M', 30, NULL, NOW(), NOW()),
('var_014_2', 'prd_014', 'L', 'Be', 'QN-014-L', 25, NULL, NOW(), NOW()),
('var_014_3', 'prd_014', 'XL', 'Be', 'QN-014-XL', 20, NULL, NOW(), NOW()),

-- PRODUCT 015
('var_015_1', 'prd_015', 'M', 'Đen', 'QN-015-M', 30, NULL, NOW(), NOW()),
('var_015_2', 'prd_015', 'L', 'Đen', 'QN-015-L', 25, NULL, NOW(), NOW()),
('var_015_3', 'prd_015', 'XL', 'Đen', 'QN-015-XL', 20, NULL, NOW(), NOW()),

-- PRODUCT 016
('var_016_1', 'prd_016', 'M', 'Xám', 'QN-016-M', 30, NULL, NOW(), NOW()),
('var_016_2', 'prd_016', 'L', 'Xám', 'QN-016-L', 25, NULL, NOW(), NOW()),
('var_016_3', 'prd_016', 'XL', 'Xám', 'QN-016-XL', 20, NULL, NOW(), NOW()),

-- PRODUCT 017
('var_017_1', 'prd_017', 'M', 'Xanh Rêu', 'QN-017-M', 30, NULL, NOW(), NOW()),
('var_017_2', 'prd_017', 'L', 'Xanh Rêu', 'QN-017-L', 25, NULL, NOW(), NOW()),
('var_017_3', 'prd_017', 'XL', 'Xanh Rêu', 'QN-017-XL', 20, NULL, NOW(), NOW()),

-- PRODUCT 018
('var_018_1', 'prd_018', 'M', 'Trắng Đen', 'QN-018-M', 30, NULL, NOW(), NOW()),
('var_018_2', 'prd_018', 'L', 'Trắng Đen', 'QN-018-L', 25, NULL, NOW(), NOW()),
('var_018_3', 'prd_018', 'XL', 'Trắng Đen', 'QN-018-XL', 20, NULL, NOW(), NOW()),

-- PRODUCT 019
('var_019_1', 'prd_019', 'M', 'Đen', 'QN-019-M', 30, NULL, NOW(), NOW()),
('var_019_2', 'prd_019', 'L', 'Đen', 'QN-019-L', 25, NULL, NOW(), NOW()),
('var_019_3', 'prd_019', 'XL', 'Đen', 'QN-019-XL', 20, NULL, NOW(), NOW()),

-- PRODUCT 020
('var_020_1', 'prd_020', 'M', 'Trắng', 'QN-020-M', 30, NULL, NOW(), NOW()),
('var_020_2', 'prd_020', 'L', 'Trắng', 'QN-020-L', 25, NULL, NOW(), NOW()),
('var_020_3', 'prd_020', 'XL', 'Trắng', 'QN-020-XL', 20, NULL, NOW(), NOW());

COMMIT;

-- ==========================================
-- 5. KIEM TRA DU LIEU
-- ==========================================

SELECT COUNT(*) AS total_users FROM users;
SELECT COUNT(*) AS total_categories FROM categories;
SELECT COUNT(*) AS total_products FROM products;
SELECT COUNT(*) AS total_variants FROM product_variants;