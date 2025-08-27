ALTER TABLE `follow_up_requests` DROP FOREIGN KEY `fk_followup_order`;
--> statement-breakpoint
ALTER TABLE `order_requests` MODIFY COLUMN `client_phone` varchar(64) NOT NULL;--> statement-breakpoint
ALTER TABLE `order_requests` MODIFY COLUMN `product_id` varchar(36);--> statement-breakpoint
ALTER TABLE `follow_up_requests` MODIFY COLUMN `client_phone` varchar(64) NOT NULL;--> statement-breakpoint
ALTER TABLE `follow_up_requests` MODIFY COLUMN `client_email` varchar(255) NOT NULL;--> statement-breakpoint
ALTER TABLE `follow_up_requests` MODIFY COLUMN `order_request_id` varchar(36);--> statement-breakpoint
ALTER TABLE `products` ADD `product_ref` varchar(16) NOT NULL;--> statement-breakpoint
ALTER TABLE `order_requests` ADD `order_ref` varchar(16) NOT NULL;--> statement-breakpoint
ALTER TABLE `follow_up_requests` ADD `message` text NOT NULL;--> statement-breakpoint
ALTER TABLE `follow_up_requests` ADD `contact_type` enum('existing-order','general-contact') DEFAULT 'general-contact' NOT NULL;--> statement-breakpoint
ALTER TABLE `follow_up_requests` ADD `created_at` timestamp DEFAULT (now()) NOT NULL;--> statement-breakpoint
ALTER TABLE `products` ADD CONSTRAINT `ux_products_product_ref` UNIQUE(`product_ref`);--> statement-breakpoint
ALTER TABLE `order_requests` ADD CONSTRAINT `ux_order_requests_order_ref` UNIQUE(`order_ref`);--> statement-breakpoint
ALTER TABLE `follow_up_requests` ADD CONSTRAINT `fk_followup_order` FOREIGN KEY (`order_request_id`) REFERENCES `order_requests`(`order_request_id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `idx_followups_created` ON `follow_up_requests` (`created_at`);