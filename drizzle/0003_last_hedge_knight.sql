CREATE TABLE `analytics_page_views` (
	`id` varchar(36) NOT NULL,
	`ts` datetime NOT NULL,
	`path` varchar(512) NOT NULL,
	`referrer` varchar(512),
	`ua` varchar(255),
	`country` varchar(2),
	`visitor_hash` varchar(64) NOT NULL,
	CONSTRAINT `analytics_page_views_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `idx_apv_ts` ON `analytics_page_views` (`ts`);--> statement-breakpoint
CREATE INDEX `idx_apv_path` ON `analytics_page_views` (`path`);