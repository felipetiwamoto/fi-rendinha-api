-- O link da loja passa a ser slug + "-" + code. O code é fixo e único; o slug (parte do nome) pode repetir.
DROP INDEX `Store_slug_key` ON `Store`;

ALTER TABLE `Store` ADD COLUMN `code` VARCHAR(8) NULL AFTER `slug`;
UPDATE `Store` SET `code` = LEFT(REPLACE(`id`, '-', ''), 8);
ALTER TABLE `Store` MODIFY `code` VARCHAR(8) NOT NULL;
CREATE UNIQUE INDEX `Store_code_key` ON `Store`(`code`);

-- Endereço vira estruturado (CEP, rua, número...), igual ao endereço de entrega.
ALTER TABLE `Store` DROP COLUMN `address`;
ALTER TABLE `Store` ADD COLUMN `address` JSON NULL AFTER `phone`;
