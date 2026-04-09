import pkg from 'agora-access-token';
const { RtcTokenBuilder, RtcRole, RtmTokenBuilder, RtmRole } = pkg;

/* ===========================================================
   ENV VALIDATION (CRITICAL)
=========================================================== */
const APP_ID = process.env.AGORA_APP_ID;
const APP_CERTIFICATE = process.env.AGORA_APP_CERTIFICATE;

if (!APP_ID || !APP_CERTIFICATE) {
  throw new Error("Agora APP_ID or APP_CERTIFICATE is missing in environment variables");
}

/* ===========================================================
   TOKEN EXPIRY
=========================================================== */
const getExpiry = () => {
  const currentTimestamp = Math.floor(Date.now() / 1000);

  const expirySeconds = Number(process.env.AGORA_TOKEN_EXPIRY) || 3600;

  return currentTimestamp + expirySeconds;
};

/* ===========================================================
   GENERATE RTC TOKEN
=========================================================== */
export const generateRtcToken = ({ channelName, uid, role }) => {
  if (!channelName || uid === undefined || uid === null) {
    throw new Error("Invalid RTC token params: channelName or uid missing");
  }

  const numericUid = Number(uid);

  if (isNaN(numericUid)) {
    throw new Error("RTC UID must be a number");
  }

  const rtcRole = role === 'host'
    ? RtcRole.PUBLISHER
    : RtcRole.SUBSCRIBER;

  const privilegeExpireTime = getExpiry();

  return RtcTokenBuilder.buildTokenWithUid(
    APP_ID,
    APP_CERTIFICATE,
    channelName,
    numericUid,
    rtcRole,
    privilegeExpireTime
  );
};

/* ===========================================================
   GENERATE RTM TOKEN
=========================================================== */
export const generateRtmToken = ({ uid }) => {
  if (uid === undefined || uid === null) {
    throw new Error("Invalid RTM token params: uid missing");
  }

  const stringUid = String(uid);
  const privilegeExpireTime = getExpiry();

  return RtmTokenBuilder.buildToken(
    APP_ID,
    APP_CERTIFICATE,
    stringUid,
    RtmRole.Rtm_User,
    privilegeExpireTime
  );
};