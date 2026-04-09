import axios from 'axios';
import { generateRtcToken } from './agoraHelper.js';
import logger from '../utils/logger.js';

const APP_ID          = process.env.AGORA_APP_ID;
const CUSTOMER_ID     = process.env.AGORA_CUSTOMER_ID;
const CUSTOMER_SECRET = process.env.AGORA_CUSTOMER_SECRET;

const auth = Buffer.from(`${CUSTOMER_ID}:${CUSTOMER_SECRET}`).toString('base64');

// Fixed UID for the cloud recording bot — must not collide with any real user UID
const RECORDING_UID = '999999';

/* ─── AXIOS INSTANCE ─────────────────────────────────────── */
const agoraAPI = axios.create({
    baseURL: `https://api.agora.io/v1/apps/${APP_ID}/cloud_recording`,
    headers: {
        Authorization:  `Basic ${auth}`,
        'Content-Type': 'application/json'
    },
    timeout: 30000
});

/* ─── LAYOUT BUILDER ─────────────────────────────────────────
   Canvas: 1920 × 1080
   Tutor  → full canvas (background layer)
   Students → right column, stacked vertically (20% wide each)
   Supports up to 6 students.
   Currently UNUSED — re-enable by passing layoutConfig inside
   transcodingConfig and switching mixedVideoLayout to 3.
────────────────────────────────────────────────────────────── */
const buildLayoutConfig = (tutorUid, studentUids = []) => {
    const tutorSlot = {
        uid:         String(tutorUid),
        x_axis:      0.0,
        y_axis:      0.0,
        width:       1.0,
        height:      1.0,
        alpha:       1.0,
        render_mode: 1
    };

    const maxStudents = 6;
    const slotHeight  = 1 / maxStudents;
    const slotWidth   = 0.2;
    const slotX       = 1.0 - slotWidth;

    const studentSlots = studentUids.slice(0, maxStudents).map((uid, i) => ({
        uid:         String(uid),
        x_axis:      slotX,
        y_axis:      i * slotHeight,
        width:       slotWidth,
        height:      slotHeight,
        alpha:       1.0,
        render_mode: 1
    }));

    return [tutorSlot, ...studentSlots];
};

/* ─── ACQUIRE ────────────────────────────────────────────── */
export const acquireResource = async (channelName) => {
    const res = await agoraAPI.post('/acquire', {
        cname: channelName,
        uid:   RECORDING_UID,
        clientRequest: {
            resourceExpiredHour: 24,
            scene: 0
        }
    });
    return res.data.resourceId;
};

/* ─── START ──────────────────────────────────────────────────
   CURRENT MODE: Tutor-only recording (student cams excluded).
   To re-enable student cams:
     1. Remove subscribeVideoUids / subscribeAudioUids
     2. Uncomment the layoutConfig line
     3. Change mixedVideoLayout back to 3 (custom layout)
────────────────────────────────────────────────────────────── */
export const startRecording = async ({ channelName, tutorUid, studentUids = [] }) => {
    try {
        const resourceId = await acquireResource(channelName);

        const token = generateRtcToken({
            channelName,
            uid:  RECORDING_UID,
            role: 'host'
        });

        // const layoutConfig = buildLayoutConfig(tutorUid, studentUids);

        const res = await agoraAPI.post(
            `/resourceid/${resourceId}/mode/mix/start`,
            {
                cname: channelName,
                uid:   RECORDING_UID,
                clientRequest: {
                    token,
                    recordingConfig: {
                        channelType:     1,
                        streamTypes:     2,
                        subscribeVideoUids: [String(tutorUid)],
                        subscribeAudioUids: [String(tutorUid)],
                        audioProfile:    2,
                        videoStreamType: 0,
                        maxIdleTime:     30,
                        transcodingConfig: {
                            width:            1920,
                            height:           1080,
                            fps:              30,
                            bitrate:          3000,
                            mixedVideoLayout: 0,
                            backgroundColor:  '#000000'
                            // layoutConfig,
                        }
                    },
                    recordingFileConfig: {
                        avFileType: ['hls', 'mp4']
                    },
                    storageConfig: {
                        vendor:         1,
                        region:         Number(process.env.S3_REGION_AGORA),
                        bucket:         process.env.S3_BUCKET,
                        accessKey:      process.env.S3_ACCESS_KEY,
                        secretKey:      process.env.S3_SECRET_KEY,
                        fileNamePrefix: [process.env.S3_STORAGE_FOLDER, 'recordings', channelName]
                    }
                }
            }
        );

        logger.info(`[Recording] Started | channel=${channelName} | sid=${res.data.sid}`);

        return {
            resourceId,
            sid: res.data.sid,
            uid: RECORDING_UID
        };

    } catch (err) {
        logger.error(`[Recording] Start failed: ${err.response?.data?.message || err.message}`);
        throw err;
    }
};

/* ─── STOP ───────────────────────────────────────────────── */
export const stopRecording = async ({ resourceId, sid, channelName }) => {
    try {
        const res = await agoraAPI.post(
            `/resourceid/${resourceId}/sid/${sid}/mode/mix/stop`,
            {
                cname: channelName,
                uid:   RECORDING_UID,
                clientRequest: {}
            }
        );

        logger.info(`[Recording] Stopped | channel=${channelName}`);
        return res.data;

    } catch (err) {
        const error = err.response?.data;

        // 404 = worker already expired / stopped — treat as success
        if (error?.code === 404 || err.response?.status === 404) {
            return {
                serverResponse: { fileList: [] },
                warning:        'Recording worker expired or already stopped'
            };
        }

        logger.error(`[Recording] Stop failed: ${error?.message || err.message}`);
        throw err;
    }
};

/* ─── QUERY (debugging only) ────────────────────────────── */
export const queryRecording = async ({ resourceId, sid }) => {
    try {
        const res = await agoraAPI.get(
            `/resourceid/${resourceId}/sid/${sid}/mode/mix/query`
        );
        return res.data;
    } catch (err) {
        logger.error(`[Recording] Query failed: ${err.response?.data?.message || err.message}`);
        throw err;
    }
};

export const wait = (ms) => new Promise(res => setTimeout(res, ms));