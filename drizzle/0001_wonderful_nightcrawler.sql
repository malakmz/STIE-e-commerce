ALTER TABLE `follow_up_requests` DROP FOREIGN KEY `fk_followup_order`;
--> statement-breakpoint
ALTER TABLE `follow_up_requests` MODIFY COLUMN `client_phone` varchar(64) NOT NULL;--> statement-breakpoint
ALTER TABLE `follow_up_requests` MODIFY COLUMN `client_email` varchar(255) NOT NULL;--> statement-breakpoint
ALTER TABLE `follow_up_requests` MODIFY COLUMN `order_request_id` varchar(36);--> statement-breakpoint
ALTER TABLE `follow_up_requests` ADD `message` text NOT NULL;--> statement-breakpoint
ALTER TABLE `follow_up_requests` ADD `contact_type` enum('existing-order','general-contact') DEFAULT 'general-contact' NOT NULL;--> statement-breakpoint
ALTER TABLE `follow_up_requests` ADD `created_at` timestamp DEFAULT (now()) NOT NULL;--> statement-breakpoint
ALTER TABLE `follow_up_requests` ADD CONSTRAINT `fk_followup_order` FOREIGN KEY (`order_request_id`) REFERENCES `order_requests`(`order_request_id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `idx_followups_created` ON `follow_up_requests` (`created_at`);