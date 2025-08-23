CREATE TABLE `partners` (
	`partner_id` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`website` varchar(512),
	`logo_path` varchar(512),
	CONSTRAINT `partners_partner_id` PRIMARY KEY(`partner_id`)
);
--> statement-breakpoint
ALTER TABLE `order_requests` ADD `attachments` json DEFAULT ('[]');