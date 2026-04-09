import cron from "node-cron";
import moment from "moment";
import db from "../config/db.js";
import { generateSessionsForBatch } from "../services/sessionGenerator.js";

export const startMonthlyCron = () => {

    cron.schedule("0 0 * * *", async () => {

        const today = moment();
        const daysLeft = moment().endOf("month").diff(today, "days");

        if (daysLeft === 3) {

            const [batches] = await db.execute(
                `SELECT id FROM master_batches
                WHERE is_schedule_active=1
                AND is_active=1`
            );

            for (const batch of batches) {
                await generateSessionsForBatch(batch.id, "CRON");
            }

            console.log("Next month sessions generated");
        }

    });

};