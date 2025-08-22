CREATE TABLE `admins` (
	`admin_id` varchar(36) NOT NULL,
	`username` varchar(255) NOT NULL,
	`email` varchar(255) NOT NULL,
	`password` varchar(255) NOT NULL,
	`profile_img` json DEFAULT ('[]'),
	CONSTRAINT `admins_admin_id` PRIMARY KEY(`admin_id`)
);
--> statement-breakpoint
CREATE TABLE `categories` (
	`category_id` varchar(36) NOT NULL,
	`category_name` varchar(255) NOT NULL,
	`category_image` json DEFAULT ('[]'),
	CONSTRAINT `categories_category_id` PRIMARY KEY(`category_id`)
);
--> statement-breakpoint
CREATE TABLE `products` (
	`product_id` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`image` json DEFAULT ('[]'),
	`category_id` varchar(36) NOT NULL,
	CONSTRAINT `products_product_id` PRIMARY KEY(`product_id`)
);
--> statement-breakpoint
CREATE TABLE `reviews` (
	`review_id` varchar(36) NOT NULL,
	`nb_stars` int NOT NULL,
	`comment` text,
	`image` json DEFAULT ('[]'),
	`product_id` varchar(36) NOT NULL,
	CONSTRAINT `reviews_review_id` PRIMARY KEY(`review_id`)
);
--> statement-breakpoint
CREATE TABLE `order_requests` (
	`order_request_id` varchar(36) NOT NULL,
	`client_name` varchar(255) NOT NULL,
	`client_email` varchar(255) NOT NULL,
	`client_phone` varchar(64),
	`message` text,
	`status` enum('pending','approved','rejected','fulfilled','cancelled') NOT NULL DEFAULT 'pending',
	`order_date` date NOT NULL,
	`product_id` varchar(36) NOT NULL,
	`attachments` json DEFAULT ('[]'),
	CONSTRAINT `order_requests_order_request_id` PRIMARY KEY(`order_request_id`)
);
--> statement-breakpoint
CREATE TABLE `follow_up_requests` (
	`follow_up_request_id` varchar(36) NOT NULL,
	`client_name` varchar(255) NOT NULL,
	`client_phone` varchar(64),
	`client_email` varchar(255),
	`order_request_id` varchar(36) NOT NULL,
	CONSTRAINT `follow_up_requests_follow_up_request_id` PRIMARY KEY(`follow_up_request_id`)
);
--> statement-breakpoint
CREATE TABLE `services` (
	`service_id` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`image` json DEFAULT ('[]'),
	CONSTRAINT `services_service_id` PRIMARY KEY(`service_id`)
);
--> statement-breakpoint
ALTER TABLE `follow_up_requests` ADD CONSTRAINT `fk_followup_order` FOREIGN KEY (`order_request_id`) REFERENCES `order_requests`(`order_request_id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `idx_products_category` ON `products` (`category_id`);--> statement-breakpoint
CREATE INDEX `idx_reviews_product` ON `reviews` (`product_id`);--> statement-breakpoint
CREATE INDEX `idx_order_requests_product` ON `order_requests` (`product_id`);--> statement-breakpoint
CREATE INDEX `idx_followups_order` ON `follow_up_requests` (`order_request_id`);