import { backfillMissingSessionsService } from "../services/backfillService.js";

export const backfillMissingSessions = async (req, res) => {
    try {
        const report = await backfillMissingSessionsService();

        const totalCreated = report.processed.reduce(
            (sum, b) => sum + b.newSessionsCreated, 0
        );

        return res.status(200).json({
            success: true,
            message: `Backfill complete. ${totalCreated} new session(s) created across ${report.processed.length} batch(es).`,
            summary: {
                totalBatches: report.totalBatches,
                processedCount: report.processed.length,
                skippedCount: report.skipped.length,
                failedCount: report.failed.length,
                totalNewSessionsCreated: totalCreated,
            },
            details: {
                processed: report.processed,
                skipped: report.skipped,
                failed: report.failed,
            },
        });

    } catch (err) {
        console.error("Backfill error:", err);
        return res.status(500).json({
            success: false,
            message: "Backfill failed",
            error: err.message,
        });
    }
};