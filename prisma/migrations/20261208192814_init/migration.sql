-- CreateTable
CREATE TABLE `Store` (
    `id` VARCHAR(191) NOT NULL,
    `authUserID` VARCHAR(36) NOT NULL,
    `slug` VARCHAR(60) NOT NULL,
    `name` VARCHAR(60) NOT NULL,
    `phone` VARCHAR(11) NOT NULL,
    `address` VARCHAR(200) NOT NULL,
    `timezone` VARCHAR(60) NOT NULL DEFAULT 'America/Sao_Paulo',
    `latitude` DOUBLE NULL,
    `longitude` DOUBLE NULL,
    `menuPageTitle` VARCHAR(60) NOT NULL,
    `menuPageDescription` VARCHAR(300) NOT NULL,
    `servicesPageTitle` VARCHAR(60) NOT NULL,
    `servicesPageDescription` VARCHAR(300) NOT NULL,
    `openingMode` ENUM('OPEN', 'CLOSED', 'SCHEDULE') NOT NULL DEFAULT 'SCHEDULE',
    `openingSchedule` JSON NOT NULL,
    `dineInEnabled` BOOLEAN NOT NULL DEFAULT true,
    `pickupEnabled` BOOLEAN NOT NULL DEFAULT true,
    `deliveryEnabled` BOOLEAN NOT NULL DEFAULT false,
    `deliveryBaseFeeCents` INTEGER NOT NULL DEFAULT 0,
    `deliveryPerKmCents` INTEGER NOT NULL DEFAULT 0,
    `deliveryMaxDistanceKm` DOUBLE NOT NULL DEFAULT 5,
    `servicesEnabled` BOOLEAN NOT NULL DEFAULT false,
    `serviceSchedule` JSON NOT NULL,
    `serviceCapacity` INTEGER NOT NULL DEFAULT 1,
    `serviceSlotMinutes` INTEGER NOT NULL DEFAULT 30,
    `orderSequence` INTEGER NOT NULL DEFAULT 0,
    `appointmentSequence` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NULL,

    UNIQUE INDEX `Store_authUserID_key`(`authUserID`),
    UNIQUE INDEX `Store_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CustomerProfile` (
    `authUserID` VARCHAR(36) NOT NULL,
    `name` VARCHAR(50) NOT NULL,
    `phone` VARCHAR(11) NOT NULL DEFAULT '',
    `addressPostalCode` CHAR(8) NULL,
    `addressStreet` VARCHAR(120) NULL,
    `addressNumber` VARCHAR(10) NULL,
    `addressComplement` VARCHAR(60) NULL,
    `addressDistrict` VARCHAR(60) NULL,
    `addressCity` VARCHAR(60) NULL,
    `addressState` CHAR(2) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NULL,

    PRIMARY KEY (`authUserID`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Category` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(40) NOT NULL,
    `storeID` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `Category_storeID_name_key`(`storeID`, `name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Tag` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(40) NOT NULL,
    `storeID` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `Tag_storeID_name_key`(`storeID`, `name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Product` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(80) NOT NULL,
    `description` VARCHAR(500) NOT NULL,
    `priceCents` INTEGER NOT NULL,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NULL,
    `storeID` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ProductCategory` (
    `productID` VARCHAR(191) NOT NULL,
    `categoryID` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`productID`, `categoryID`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ProductTag` (
    `productID` VARCHAR(191) NOT NULL,
    `tagID` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`productID`, `tagID`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Menu` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(60) NOT NULL,
    `description` VARCHAR(300) NOT NULL,
    `active` BOOLEAN NOT NULL DEFAULT false,
    `storeID` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `MenuProduct` (
    `menuID` VARCHAR(191) NOT NULL,
    `productID` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`menuID`, `productID`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Service` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(80) NOT NULL,
    `description` VARCHAR(500) NOT NULL,
    `priceCents` INTEGER NOT NULL,
    `durationMinutes` INTEGER NOT NULL,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `storeID` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Order` (
    `id` VARCHAR(191) NOT NULL,
    `number` INTEGER NOT NULL,
    `customerAuthUserID` VARCHAR(36) NOT NULL,
    `storeName` VARCHAR(60) NOT NULL,
    `storeSlug` VARCHAR(60) NOT NULL,
    `storePhone` VARCHAR(11) NOT NULL,
    `customerName` VARCHAR(50) NOT NULL,
    `customerPhone` VARCHAR(11) NOT NULL,
    `fulfillment` ENUM('DINE_IN', 'PICKUP', 'DELIVERY') NOT NULL,
    `deliveryAddress` JSON NULL,
    `deliveryDistanceKm` DOUBLE NULL,
    `subtotalCents` INTEGER NOT NULL,
    `deliveryFeeCents` INTEGER NOT NULL,
    `totalCents` INTEGER NOT NULL,
    `status` ENUM('AWAITING_APPROVAL', 'IN_PROGRESS', 'REFUSED', 'CANCELED_BY_CUSTOMER', 'CANCELED_BY_STORE', 'PREPARED', 'DELIVERED', 'FINISHED') NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `storeID` VARCHAR(191) NOT NULL,

    INDEX `Order_storeID_createdAt_idx`(`storeID`, `createdAt`),
    INDEX `Order_customerAuthUserID_createdAt_idx`(`customerAuthUserID`, `createdAt`),
    UNIQUE INDEX `Order_storeID_number_key`(`storeID`, `number`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `OrderItem` (
    `id` VARCHAR(191) NOT NULL,
    `productID` VARCHAR(36) NOT NULL,
    `name` VARCHAR(80) NOT NULL,
    `description` VARCHAR(500) NOT NULL,
    `unitPriceCents` INTEGER NOT NULL,
    `quantity` INTEGER NOT NULL,
    `subtotalCents` INTEGER NOT NULL,
    `position` INTEGER NOT NULL,
    `orderID` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `OrderStatusEvent` (
    `id` VARCHAR(191) NOT NULL,
    `status` ENUM('AWAITING_APPROVAL', 'IN_PROGRESS', 'REFUSED', 'CANCELED_BY_CUSTOMER', 'CANCELED_BY_STORE', 'PREPARED', 'DELIVERED', 'FINISHED') NOT NULL,
    `actor` ENUM('STORE', 'CUSTOMER') NOT NULL,
    `actorName` VARCHAR(60) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `orderID` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Appointment` (
    `id` VARCHAR(191) NOT NULL,
    `number` INTEGER NOT NULL,
    `customerAuthUserID` VARCHAR(36) NOT NULL,
    `storeName` VARCHAR(60) NOT NULL,
    `storeSlug` VARCHAR(60) NOT NULL,
    `storePhone` VARCHAR(11) NOT NULL,
    `customerName` VARCHAR(50) NOT NULL,
    `customerPhone` VARCHAR(11) NOT NULL,
    `serviceID` VARCHAR(36) NOT NULL,
    `serviceName` VARCHAR(80) NOT NULL,
    `serviceDescription` VARCHAR(500) NOT NULL,
    `servicePriceCents` INTEGER NOT NULL,
    `serviceDurationMinutes` INTEGER NOT NULL,
    `date` CHAR(10) NOT NULL,
    `startMinute` INTEGER NOT NULL,
    `endMinute` INTEGER NOT NULL,
    `status` ENUM('AWAITING_APPROVAL', 'CONFIRMED', 'REFUSED', 'CANCELED_BY_CUSTOMER', 'CANCELED_BY_STORE', 'COMPLETED', 'NO_SHOW') NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `storeID` VARCHAR(191) NOT NULL,

    INDEX `Appointment_storeID_date_idx`(`storeID`, `date`),
    INDEX `Appointment_customerAuthUserID_date_idx`(`customerAuthUserID`, `date`),
    UNIQUE INDEX `Appointment_storeID_number_key`(`storeID`, `number`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `AppointmentStatusEvent` (
    `id` VARCHAR(191) NOT NULL,
    `status` ENUM('AWAITING_APPROVAL', 'CONFIRMED', 'REFUSED', 'CANCELED_BY_CUSTOMER', 'CANCELED_BY_STORE', 'COMPLETED', 'NO_SHOW') NOT NULL,
    `actor` ENUM('STORE', 'CUSTOMER') NOT NULL,
    `actorName` VARCHAR(60) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `appointmentID` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Category` ADD CONSTRAINT `Category_storeID_fkey` FOREIGN KEY (`storeID`) REFERENCES `Store`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Tag` ADD CONSTRAINT `Tag_storeID_fkey` FOREIGN KEY (`storeID`) REFERENCES `Store`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Product` ADD CONSTRAINT `Product_storeID_fkey` FOREIGN KEY (`storeID`) REFERENCES `Store`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProductCategory` ADD CONSTRAINT `ProductCategory_productID_fkey` FOREIGN KEY (`productID`) REFERENCES `Product`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProductCategory` ADD CONSTRAINT `ProductCategory_categoryID_fkey` FOREIGN KEY (`categoryID`) REFERENCES `Category`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProductTag` ADD CONSTRAINT `ProductTag_productID_fkey` FOREIGN KEY (`productID`) REFERENCES `Product`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProductTag` ADD CONSTRAINT `ProductTag_tagID_fkey` FOREIGN KEY (`tagID`) REFERENCES `Tag`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Menu` ADD CONSTRAINT `Menu_storeID_fkey` FOREIGN KEY (`storeID`) REFERENCES `Store`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MenuProduct` ADD CONSTRAINT `MenuProduct_menuID_fkey` FOREIGN KEY (`menuID`) REFERENCES `Menu`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MenuProduct` ADD CONSTRAINT `MenuProduct_productID_fkey` FOREIGN KEY (`productID`) REFERENCES `Product`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Service` ADD CONSTRAINT `Service_storeID_fkey` FOREIGN KEY (`storeID`) REFERENCES `Store`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Order` ADD CONSTRAINT `Order_storeID_fkey` FOREIGN KEY (`storeID`) REFERENCES `Store`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OrderItem` ADD CONSTRAINT `OrderItem_orderID_fkey` FOREIGN KEY (`orderID`) REFERENCES `Order`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OrderStatusEvent` ADD CONSTRAINT `OrderStatusEvent_orderID_fkey` FOREIGN KEY (`orderID`) REFERENCES `Order`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Appointment` ADD CONSTRAINT `Appointment_storeID_fkey` FOREIGN KEY (`storeID`) REFERENCES `Store`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AppointmentStatusEvent` ADD CONSTRAINT `AppointmentStatusEvent_appointmentID_fkey` FOREIGN KEY (`appointmentID`) REFERENCES `Appointment`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
