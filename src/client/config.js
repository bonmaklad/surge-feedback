const getEnvValue = (key, fallback = "") =>
  String(process.env[key] || fallback).trim();

const parseBoolean = (value, fallback = false) => {
  const normalized = String(value || "").trim().toLowerCase();
  if (!normalized) return fallback;
  return ["1", "true", "yes", "on"].includes(normalized);
};

export const getClientFeedbackConfig = () => {
  const appEnv = getEnvValue(
    "NEXT_PUBLIC_APP_ENV",
    process.env.NODE_ENV || "development"
  ).toLowerCase();

  return {
    enabled:
      parseBoolean(process.env.NEXT_PUBLIC_ENABLE_FEEDBACK, false) &&
      !["prod", "production"].includes(appEnv),
    appEnv,
    maxAttachments:
      Number(getEnvValue("NEXT_PUBLIC_FEEDBACK_MAX_ATTACHMENTS", "5")) || 5,
    maxFileSizeBytes:
      (Number(getEnvValue("NEXT_PUBLIC_FEEDBACK_MAX_FILE_SIZE_MB", "100")) || 100) *
      1024 *
      1024,
    allowScreenshot: parseBoolean(
      process.env.NEXT_PUBLIC_FEEDBACK_ENABLE_SCREENSHOT,
      true
    ),
    allowVideo: parseBoolean(process.env.NEXT_PUBLIC_FEEDBACK_ENABLE_VIDEO, true),
    allowMic: parseBoolean(process.env.NEXT_PUBLIC_FEEDBACK_ENABLE_MIC, true),
  };
};
