export const SESSION_CONSTANTS = {
    EARLY_START_MINUTES: Number(process.env.EARLY_START_MINUTES) || 20,
    EARLY_JOIN_MINUTES: Number(process.env.EARLY_JOIN_MINUTES) || 10,
    REJOIN_LIMIT: Number(process.env.REJOIN_LIMIT) || 10
};