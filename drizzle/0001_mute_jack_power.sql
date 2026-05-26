CREATE TABLE `daily_trade_counters` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`tradeDate` varchar(10) NOT NULL,
	`tradeCount` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `daily_trade_counters_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `monthly_report_cards` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`month` varchar(7) NOT NULL,
	`totalTrades` int DEFAULT 0,
	`winCount` int DEFAULT 0,
	`lossCount` int DEFAULT 0,
	`breakevenCount` int DEFAULT 0,
	`winRate` decimal(5,2) DEFAULT '0',
	`pullbackWins` int DEFAULT 0,
	`pullbackLosses` int DEFAULT 0,
	`protrendWins` int DEFAULT 0,
	`protrendLosses` int DEFAULT 0,
	`topPairs` json,
	`totalProfitLoss` decimal(12,5),
	`averageRiskReward` decimal(5,2),
	`bestSetupType` varchar(50),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `monthly_report_cards_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `protrend_checklists` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`currencyPair` varchar(20) NOT NULL,
	`trendDirectionConfirmed` boolean DEFAULT false,
	`swingRangeMarked` boolean DEFAULT false,
	`protectedLowMarked` boolean DEFAULT false,
	`poiReactionDetected` boolean DEFAULT false,
	`initialMitigationSwept` boolean DEFAULT false,
	`liquiditySweepDetected` boolean DEFAULT false,
	`liquidityType` varchar(20),
	`positionEntered` boolean DEFAULT false,
	`targetZone` text,
	`notes` text,
	`efficiencyScore` decimal(5,2),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `protrend_checklists_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pullback_checklists` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`currencyPair` varchar(20) NOT NULL,
	`htfDirectionConfirmed` boolean DEFAULT false,
	`swingRangeMarked` boolean DEFAULT false,
	`bosDetected` boolean DEFAULT false,
	`mssDetected` boolean DEFAULT false,
	`candleMarked` boolean DEFAULT false,
	`liquiditySweepDetected` boolean DEFAULT false,
	`liquidityType` varchar(20),
	`positionEntered` boolean DEFAULT false,
	`targetZone` text,
	`notes` text,
	`efficiencyScore` decimal(5,2),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `pullback_checklists_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `screenshots` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`storageKey` varchar(255) NOT NULL,
	`storageUrl` text NOT NULL,
	`currencyPair` varchar(20),
	`mssDetected` boolean DEFAULT false,
	`fvgDetected` boolean DEFAULT false,
	`liquiditySweeped` boolean DEFAULT false,
	`htfBiasAligned` boolean DEFAULT false,
	`aiAnalysis` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `screenshots_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `trade_journals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`currencyPair` varchar(20) NOT NULL,
	`modelUsed` enum('Pullback Entry Model','ProTrend Entry Model') NOT NULL,
	`entryPrice` decimal(12,5) NOT NULL,
	`exitPrice` decimal(12,5),
	`entryTime` timestamp,
	`exitTime` timestamp,
	`result` enum('win','loss','breakeven','pending') DEFAULT 'pending',
	`profitLoss` decimal(12,5),
	`riskRewardRatio` decimal(5,2),
	`notes` text,
	`aiJournalEntry` text,
	`setupQualityScore` decimal(5,2),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `trade_journals_id` PRIMARY KEY(`id`)
);
