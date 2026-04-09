-- Run this to create the users table (same DB as products or separate).
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  passwordHash VARCHAR(255) NULL,
  googleId VARCHAR(255) NULL,
  name VARCHAR(255) NULL,
  stripeCustomerId VARCHAR(255) NULL,
  stripeSubscriptionId VARCHAR(255) NULL,
  subscriptionStatus VARCHAR(50) NOT NULL DEFAULT 'none',
  currentPeriodEnd DATETIME NULL,
  createdAt DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updatedAt DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  UNIQUE KEY uq_users_email (email),
  UNIQUE KEY uq_users_googleId (googleId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
