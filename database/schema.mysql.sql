CREATE DATABASE IF NOT EXISTS store_ratings;
USE store_ratings;

CREATE TABLE IF NOT EXISTS `User` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `passwordHash` VARCHAR(191) NOT NULL,
  `address` VARCHAR(400) NOT NULL,
  `role` ENUM('ADMIN', 'USER', 'STORE_OWNER') NOT NULL DEFAULT 'USER',
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `User_email_key` (`email`),
  KEY `User_name_idx` (`name`),
  KEY `User_email_idx` (`email`),
  KEY `User_address_idx` (`address`),
  KEY `User_role_idx` (`role`)
);

CREATE TABLE IF NOT EXISTS `Store` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `address` VARCHAR(400) NOT NULL,
  `ownerId` VARCHAR(191) DEFAULT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `Store_email_key` (`email`),
  UNIQUE KEY `Store_ownerId_key` (`ownerId`),
  KEY `Store_name_idx` (`name`),
  KEY `Store_email_idx` (`email`),
  KEY `Store_address_idx` (`address`),
  CONSTRAINT `Store_ownerId_fkey`
    FOREIGN KEY (`ownerId`) REFERENCES `User`(`id`)
    ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS `Rating` (
  `id` VARCHAR(191) NOT NULL,
  `value` INT NOT NULL,
  `userId` VARCHAR(191) NOT NULL,
  `storeId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `Rating_userId_storeId_key` (`userId`, `storeId`),
  KEY `Rating_storeId_idx` (`storeId`),
  KEY `Rating_userId_idx` (`userId`),
  CONSTRAINT `Rating_userId_fkey`
    FOREIGN KEY (`userId`) REFERENCES `User`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `Rating_storeId_fkey`
    FOREIGN KEY (`storeId`) REFERENCES `Store`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `Rating_value_check` CHECK (`value` BETWEEN 1 AND 5)
);
