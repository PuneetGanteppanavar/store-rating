USE store_ratings;

INSERT INTO `User` (`id`, `name`, `email`, `passwordHash`, `address`, `role`, `createdAt`, `updatedAt`)
VALUES
  (
    'admin_user_1',
    'System Administrator User For Challenge',
    'admin@example.com',
    '$2b$10$jxkhcKDySHyZx8J1q59wZ.lwc5euhkk8V.S6Z.ORbIFrfB91H0EFm',
    'Admin Street, City, State, Country',
    'ADMIN',
    NOW(3),
    NOW(3)
  ),
  (
    'owner_user_1',
    'Store Owner Account For Challenge App',
    'owner@example.com',
    '$2b$10$5mDERKgOPIE0tCTVd4YfuehcIpCkh7nmL95u1TWEprARlYrei.ICe',
    'Owner Street, City, State, Country',
    'STORE_OWNER',
    NOW(3),
    NOW(3)
  ),
  (
    'normal_user_1',
    'Normal User Account For Testing Ratings',
    'user@example.com',
    '$2b$10$NGewLVCiJ/L0nL/TfM9iTu0C0PaCtZs8WcFq/Xz6HradUpjarntSe',
    'User Street, City, State, Country',
    'USER',
    NOW(3),
    NOW(3)
  )
ON DUPLICATE KEY UPDATE
  `name` = VALUES(`name`),
  `address` = VALUES(`address`),
  `role` = VALUES(`role`);

INSERT INTO `Store` (`id`, `name`, `email`, `address`, `ownerId`, `createdAt`, `updatedAt`)
VALUES
  (
    'store_1',
    'Primary Test Store',
    'store@example.com',
    'Store Address, City, State, Country',
    'owner_user_1',
    NOW(3),
    NOW(3)
  )
ON DUPLICATE KEY UPDATE
  `name` = VALUES(`name`),
  `address` = VALUES(`address`),
  `ownerId` = VALUES(`ownerId`);
