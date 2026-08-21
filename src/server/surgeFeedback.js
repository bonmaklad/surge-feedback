import crypto from "node:crypto";

const REQUIRED_ENV_KEYS = [
  "SURGE_TICKET_API_URL",
  "SURGE_TICKET_API_APP_KEY",
  "SURGE_TICKET_API_SECRET",
];

const VALID_KINDS = new Set(["bug", "issue", "change_request"]);
const VALID_PRIORITIES = new Set(["low", "medium", "high", "urgent"]);

const DEFAULT_SERVER_CONFIG = {
  enabled: true,
  defaultPriority: "medium",
};

const getEnvValue = (key, fallback = "") =>
  String(process.env[key] || fallback).trim();

const normalizeBaseUrl = (value = "") => String(value || "").trim().replace(/\/+$/, "");

export const getFeedbackServerConfig = () => {
  const config = {
    ...DEFAULT_SERVER_CONFIG,
    baseUrl: normalizeBaseUrl(getEnvValue("SURGE_TICKET_API_URL")),
    appKey: getEnvValue("SURGE_TICKET_API_APP_KEY"),
    secret: getEnvValue("SURGE_TICKET_API_SECRET"),
    timeoutMs:
      Number(getEnvValue("SURGE_TICKET_API_TIMEOUT_MS", "30000")) || 30000,
  };

  const missingKeys = REQUIRED_ENV_KEYS.filter((key) => !getEnvValue(key));
  return {
    ...config,
    missingKeys,
  };
};

export const assertFeedbackServerEnabled = () => {
  const config = getFeedbackServerConfig();

  if (config.missingKeys.length) {
    const error = new Error(
      `Feedback integration is missing env values: ${config.missingKeys.join(", ")}`
    );
    error.status = 500;
    throw error;
  }

  return config;
};

export const normalizeTicketKind = (value) => {
  const normalized = String(value || "").trim().toLowerCase();
  return VALID_KINDS.has(normalized) ? normalized : "issue";
};

export const normalizeTicketPriority = (value, fallback = "medium") => {
  const normalized = String(value || "").trim().toLowerCase();
  if (VALID_PRIORITIES.has(normalized)) return normalized;
  return VALID_PRIORITIES.has(fallback) ? fallback : "medium";
};

export const buildRequester = (input = {}) => {
  const requester = {
    name: String(input?.name || "").trim(),
    email: String(input?.email || "").trim(),
    externalUserId: String(
      input?.externalUserId || input?.userId || input?.id || ""
    ).trim(),
  };

  return Object.fromEntries(
    Object.entries(requester).filter(([, value]) => Boolean(value))
  );
};

export const buildUploadedBy = (input = {}) => buildRequester(input);

export const classifyMediaType = (mimeType = "") => {
  const normalized = String(mimeType || "").toLowerCase();
  if (normalized.startsWith("image/")) return "image";
  if (normalized.startsWith("video/")) return "video";
  return "other";
};

const buildSignature = (secret, rawBody, timestamp) =>
  crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`)
    .digest("hex");

const readResponsePayload = async (response) => {
  const text = await response.text();
  if (!text) return null;

  const contentType = String(response.headers.get("content-type") || "").toLowerCase();
  if (contentType.includes("text/html")) {
    return {
      message: "Vendor API returned an HTML response instead of JSON.",
      responseType: "html",
      rawText: text,
    };
  }

  if (contentType.includes("text/plain")) {
    return {
      message: text,
      responseType: "text",
      rawText: text,
    };
  }

  try {
    return JSON.parse(text);
  } catch (_) {
    return { message: text };
  }
};

export const postSignedVendorJson = async (path, payload) => {
  const config = assertFeedbackServerEnabled();
  const rawBody = JSON.stringify(payload);
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = buildSignature(config.secret, rawBody, timestamp);
  const requestId = crypto.randomUUID();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), config.timeoutMs);

  try {
    const response = await fetch(`${config.baseUrl}${path}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-surge-app-key": config.appKey,
        "x-surge-timestamp": String(timestamp),
        "x-surge-signature": `sha256=${signature}`,
        "x-surge-request-id": requestId,
      },
      body: rawBody,
      cache: "no-store",
      signal: controller.signal,
    });

    const payloadData = await readResponsePayload(response);
    if (!response.ok) {
      const htmlResponseMessage =
        payloadData?.responseType === "html"
          ? `Vendor API endpoint not found at ${config.baseUrl}${path}. Confirm the upstream Surge route is deployed.`
          : null;
      const genericUpstreamFailureMessage =
        response.status >= 500 &&
        (!payloadData?.message || payloadData.message === "Internal Server Error")
          ? `Vendor API returned ${response.status} from ${config.baseUrl}${path}. The remote Surge ticket server failed before the ticket could be created.`
          : null;
      const error = new Error(
        htmlResponseMessage ||
          genericUpstreamFailureMessage ||
          payloadData?.error?.message ||
          payloadData?.message ||
          "Vendor ticket integration request failed."
      );
      error.status = response.status;
      error.payload = {
        ...payloadData,
        upstreamStatus: response.status,
        upstreamUrl: `${config.baseUrl}${path}`,
      };
      throw error;
    }

    return payloadData;
  } catch (error) {
    if (error?.name === "AbortError") {
      const timeoutError = new Error("Vendor ticket integration request timed out.");
      timeoutError.status = 504;
      throw timeoutError;
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
};
