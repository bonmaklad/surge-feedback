"use client";

import React from "react";

import { getClientFeedbackConfig } from "./config.js";

const FEEDBACK_KIND_OPTIONS = [
  { value: "bug", label: "Bug" },
  { value: "issue", label: "Issue" },
  { value: "change_request", label: "Change request" },
];

const FEEDBACK_PRIORITY_OPTIONS = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

const SCREENSHOT_FILE_EXTENSION = "png";
const VIDEO_MIME_CANDIDATES = [
  "video/webm;codecs=vp9,opus",
  "video/webm;codecs=vp8,opus",
  "video/webm",
  "video/mp4",
];

const FEEDBACK_STYLES = `
  .sf-hiddenInput {
    display: none;
  }

  .sf-dockButton,
  .sf-button,
  .sf-iconButton,
  .sf-toggle {
    font: inherit;
  }

  .sf-dockButton,
  .sf-button,
  .sf-iconButton {
    border: 0;
    cursor: pointer;
    transition:
      transform 140ms ease,
      box-shadow 140ms ease,
      background-color 140ms ease,
      border-color 140ms ease,
      color 140ms ease,
      opacity 140ms ease;
  }

  .sf-dockButton:disabled,
  .sf-button:disabled,
  .sf-iconButton:disabled,
  .sf-control:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }

  .sf-dockButton {
    position: fixed;
    right: 16px;
    bottom: 16px;
    z-index: 1600;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    min-height: 48px;
    padding: 0 18px;
    border-radius: 999px;
    background: #dc2626;
    color: #ffffff;
    box-shadow: 0 16px 32px rgba(0, 0, 0, 0.24);
  }

  .sf-dockButton:hover:not(:disabled),
  .sf-button:hover:not(:disabled),
  .sf-iconButton:hover:not(:disabled) {
    transform: translateY(-1px);
  }

  .sf-dockButton:hover:not(:disabled),
  .sf-button-danger:hover:not(:disabled) {
    background: #b91c1c;
  }

  .sf-dockButtonLabel {
    font-weight: 600;
  }

  .sf-toast {
    position: fixed;
    right: 16px;
    bottom: 80px;
    z-index: 1601;
    width: min(360px, calc(100vw - 32px));
    border-radius: 16px;
    border: 1px solid #bbf7d0;
    background: #f0fdf4;
    color: #166534;
    box-shadow: 0 20px 48px rgba(15, 23, 42, 0.18);
  }

  .sf-toastInner {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 14px 16px;
  }

  .sf-toastMessage {
    flex: 1;
    min-width: 0;
    font-size: 14px;
    line-height: 1.5;
    font-weight: 600;
  }

  .sf-recordingDock {
    position: fixed;
    right: 16px;
    bottom: 16px;
    z-index: 1700;
    width: min(420px, calc(100vw - 32px));
    border-radius: 20px;
    border: 1px solid rgba(220, 38, 38, 0.2);
    background: rgba(15, 23, 42, 0.96);
    color: #ffffff;
    box-shadow: 0 24px 64px rgba(15, 23, 42, 0.36);
    backdrop-filter: blur(18px);
  }

  .sf-recordingDockInner {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 16px;
  }

  .sf-recordingHeader {
    display: flex;
    align-items: flex-start;
    gap: 12px;
  }

  .sf-recordDot {
    width: 10px;
    height: 10px;
    margin-top: 6px;
    border-radius: 999px;
    background: #fb7185;
    box-shadow: 0 0 0 6px rgba(251, 113, 133, 0.16);
    flex-shrink: 0;
  }

  .sf-recordingTitle {
    margin: 0;
    font-size: 15px;
    font-weight: 700;
  }

  .sf-recordingText {
    margin: 4px 0 0;
    font-size: 13px;
    line-height: 1.5;
    color: rgba(255, 255, 255, 0.82);
  }

  .sf-overlay {
    position: fixed;
    inset: 0;
    z-index: 1750;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    padding: 16px;
    background: rgba(15, 23, 42, 0.5);
    backdrop-filter: blur(4px);
  }

  .sf-dialog {
    width: min(760px, 100%);
    max-height: calc(100vh - 32px);
    overflow: auto;
    border-radius: 24px;
    background: #ffffff;
    color: #111827;
    box-shadow: 0 36px 100px rgba(15, 23, 42, 0.3);
  }

  .sf-dialogHeader {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
    padding: 20px 20px 16px;
    border-bottom: 1px solid #e5e7eb;
  }

  .sf-dialogTitle {
    margin: 0;
    font-size: 20px;
    line-height: 1.2;
    font-weight: 700;
  }

  .sf-dialogBody {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 20px;
  }

  .sf-dialogFooter {
    display: flex;
    flex-direction: column-reverse;
    gap: 12px;
    padding: 16px 20px 20px;
    border-top: 1px solid #e5e7eb;
  }

  .sf-alert {
    border-radius: 16px;
    border: 1px solid transparent;
    padding: 12px 14px;
    font-size: 14px;
    line-height: 1.55;
  }

  .sf-alert-info {
    border-color: #bfdbfe;
    background: #eff6ff;
    color: #1d4ed8;
  }

  .sf-alert-error {
    border-color: #fecaca;
    background: #fef2f2;
    color: #b91c1c;
  }

  .sf-alert-success {
    border-color: #bbf7d0;
    background: #f0fdf4;
    color: #166534;
  }

  .sf-progress {
    position: relative;
    height: 4px;
    overflow: hidden;
    border-radius: 999px;
    background: #fee2e2;
  }

  .sf-progressBar {
    position: absolute;
    inset: 0;
    width: 36%;
    border-radius: inherit;
    background: linear-gradient(90deg, #ef4444, #dc2626);
    animation: sf-progress-slide 1.15s ease-in-out infinite;
  }

  .sf-grid {
    display: grid;
    gap: 16px;
  }

  .sf-field {
    min-width: 0;
  }

  .sf-fieldLabel {
    display: block;
    margin-bottom: 8px;
    font-size: 14px;
    line-height: 1.35;
    font-weight: 600;
    color: #111827;
  }

  .sf-control {
    width: 100%;
    box-sizing: border-box;
    appearance: none;
    border: 1px solid #d1d5db;
    border-radius: 14px;
    background: #ffffff;
    color: #111827;
    padding: 12px 14px;
    font: inherit;
    line-height: 1.5;
    transition:
      border-color 140ms ease,
      box-shadow 140ms ease;
  }

  .sf-control:focus {
    outline: none;
    border-color: #dc2626;
    box-shadow: 0 0 0 4px rgba(220, 38, 38, 0.12);
  }

  .sf-controlTextArea {
    min-height: 140px;
    resize: vertical;
  }

  .sf-selectWrap {
    position: relative;
  }

  .sf-selectWrap::after {
    content: "";
    position: absolute;
    top: 50%;
    right: 16px;
    width: 8px;
    height: 8px;
    border-right: 2px solid #6b7280;
    border-bottom: 2px solid #6b7280;
    transform: translateY(-70%) rotate(45deg);
    pointer-events: none;
  }

  .sf-actionsRow {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: center;
  }

  .sf-sectionTitle {
    margin: 0 0 10px;
    font-size: 14px;
    line-height: 1.35;
    font-weight: 700;
    color: #111827;
  }

  .sf-sectionHint {
    margin: 10px 0 0;
    font-size: 13px;
    line-height: 1.5;
    color: #6b7280;
  }

  .sf-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 42px;
    padding: 0 16px;
    border-radius: 12px;
    text-decoration: none;
    white-space: nowrap;
  }

  .sf-button-outline {
    border: 1px solid #d1d5db;
    background: #ffffff;
    color: #111827;
  }

  .sf-button-outline:hover:not(:disabled) {
    border-color: #9ca3af;
    background: #f9fafb;
  }

  .sf-button-danger {
    background: #dc2626;
    color: #ffffff;
  }

  .sf-button-neutral {
    background: #111827;
    color: #ffffff;
  }

  .sf-button-neutral:hover:not(:disabled) {
    background: #0f172a;
  }

  .sf-button-ghost {
    background: transparent;
    color: #4b5563;
  }

  .sf-button-ghost:hover:not(:disabled) {
    background: #f3f4f6;
    color: #111827;
  }

  .sf-iconButton {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border-radius: 999px;
    background: #ffffff;
    color: #6b7280;
  }

  .sf-iconButtonBordered {
    border: 1px solid #e5e7eb;
  }

  .sf-iconButton:hover:not(:disabled) {
    color: #111827;
    background: #f9fafb;
  }

  .sf-toggle {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 10px;
    cursor: pointer;
    user-select: none;
    color: #374151;
  }

  .sf-toggleInput {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }

  .sf-toggleTrack {
    position: relative;
    display: inline-flex;
    align-items: center;
    width: 46px;
    height: 28px;
    border-radius: 999px;
    background: #d1d5db;
    transition: background-color 140ms ease;
    flex-shrink: 0;
  }

  .sf-toggleThumb {
    position: absolute;
    top: 3px;
    left: 3px;
    width: 22px;
    height: 22px;
    border-radius: 999px;
    background: #ffffff;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.18);
    transition: transform 140ms ease;
  }

  .sf-toggleInput:checked + .sf-toggleTrack {
    background: #dc2626;
  }

  .sf-toggleInput:checked + .sf-toggleTrack .sf-toggleThumb {
    transform: translateX(18px);
  }

  .sf-attachmentList {
    display: grid;
    gap: 12px;
  }

  .sf-attachmentItem {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 14px;
    border: 1px solid #e5e7eb;
    border-radius: 16px;
    background: #ffffff;
  }

  .sf-attachmentBody {
    min-width: 0;
    flex: 1;
  }

  .sf-attachmentName {
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 14px;
    line-height: 1.45;
    font-weight: 700;
    color: #111827;
  }

  .sf-chipRow {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 8px;
  }

  .sf-chip {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 26px;
    padding: 0 10px;
    border-radius: 999px;
    background: #f3f4f6;
    border: 1px solid transparent;
    color: #374151;
    font-size: 12px;
    line-height: 1;
    font-weight: 700;
  }

  .sf-chipOutline {
    background: #ffffff;
    border-color: #d1d5db;
  }

  .sf-viewToggle {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 4px;
    padding: 4px;
    border-radius: 14px;
    background: #f3f4f6;
  }

  .sf-viewToggleButton {
    min-height: 38px;
    border: 0;
    border-radius: 10px;
    background: transparent;
    color: #6b7280;
    cursor: pointer;
    font: inherit;
    font-size: 14px;
    font-weight: 700;
    transition:
      background-color 140ms ease,
      box-shadow 140ms ease,
      color 140ms ease;
  }

  .sf-viewToggleButton:hover {
    color: #111827;
  }

  .sf-viewToggleButton[aria-selected="true"] {
    background: #ffffff;
    color: #b91c1c;
    box-shadow: 0 1px 4px rgba(15, 23, 42, 0.14);
  }

  .sf-ticketList {
    display: grid;
    gap: 12px;
  }

  .sf-ticketCard {
    padding: 16px;
    border: 1px solid #e5e7eb;
    border-radius: 16px;
    background: #ffffff;
  }

  .sf-ticketHeader {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
  }

  .sf-ticketTitle {
    margin: 0;
    color: #111827;
    font-size: 15px;
    line-height: 1.45;
    font-weight: 700;
  }

  .sf-ticketDescription {
    margin: 10px 0 0;
    color: #4b5563;
    font-size: 14px;
    line-height: 1.55;
    white-space: pre-wrap;
  }

  .sf-ticketStatus {
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    min-height: 26px;
    padding: 0 10px;
    border-radius: 999px;
    background: #f3f4f6;
    color: #374151;
    font-size: 12px;
    line-height: 1;
    font-weight: 700;
  }

  .sf-ticketStatus-awaiting_client {
    background: #fff7ed;
    color: #c2410c;
  }

  .sf-ticketStatus-development {
    background: #eff6ff;
    color: #1d4ed8;
  }

  .sf-ticketStatus-closed {
    background: #f3f4f6;
    color: #4b5563;
  }

  .sf-ticketResponse {
    display: grid;
    gap: 10px;
    margin-top: 14px;
    padding-top: 14px;
    border-top: 1px solid #e5e7eb;
  }

  .sf-ticketResponse .sf-controlTextArea {
    min-height: 88px;
  }

  .sf-emptyState {
    padding: 28px 18px;
    border: 1px dashed #d1d5db;
    border-radius: 16px;
    color: #6b7280;
    font-size: 14px;
    line-height: 1.55;
    text-align: center;
  }

  @keyframes sf-progress-slide {
    0% {
      transform: translateX(-120%);
    }

    100% {
      transform: translateX(360%);
    }
  }

  @media (max-width: 639px) {
    .sf-dockButton {
      width: 56px;
      height: 56px;
      padding: 0;
      border-radius: 999px;
    }

    .sf-dockButtonLabel {
      display: none;
    }

    .sf-toast {
      bottom: 84px;
    }
  }

  @media (min-width: 640px) {
    .sf-recordingDockInner {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
    }

    .sf-dialogFooter {
      flex-direction: row;
      justify-content: flex-end;
    }
  }

  @media (min-width: 768px) {
    .sf-overlay {
      align-items: center;
      padding: 32px;
    }

    .sf-gridTwo {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
`;

const getVideoMimeType = () =>
  VIDEO_MIME_CANDIDATES.find((type) =>
    typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(type)
  ) || "";

const getFileKind = (file) => {
  const mimeType = String(file?.type || "").toLowerCase();
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType.startsWith("video/")) return "video";
  return "other";
};

const stopStream = (stream) => {
  stream?.getTracks?.().forEach((track) => track.stop());
};

const stopRecorderIfActive = (recorder) => {
  if (recorder && recorder.state !== "inactive") {
    recorder.stop();
  }
};

const waitForVideoReady = (video) =>
  new Promise((resolve, reject) => {
    const onLoaded = () => {
      cleanup();
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new Error("Unable to read the shared screen."));
    };
    const cleanup = () => {
      video.removeEventListener("loadedmetadata", onLoaded);
      video.removeEventListener("error", onError);
    };
    video.addEventListener("loadedmetadata", onLoaded);
    video.addEventListener("error", onError);
  });

const blobToFile = (blob, fileName, mimeType) =>
  new File([blob], fileName, {
    type: mimeType,
    lastModified: Date.now(),
  });

const buildAttachmentLabel = (file, sourceType) => {
  if (sourceType === "screenshot") return "Screenshot";
  if (sourceType === "recording") return "Screen recording";
  return file.name;
};

const sanitizeAttachments = (files, config, currentCount) => {
  const accepted = [];
  const errors = [];

  files.forEach((file) => {
    if (currentCount + accepted.length >= config.maxAttachments) {
      errors.push(
        `Only ${config.maxAttachments} attachments can be added to a ticket.`
      );
      return;
    }

    if (file.size > config.maxFileSizeBytes) {
      errors.push(
        `${file.name} exceeds the ${Math.round(
          config.maxFileSizeBytes / (1024 * 1024)
        )}MB limit.`
      );
      return;
    }

    accepted.push(file);
  });

  return { accepted, errors };
};

const buildResolvedRoute = (route) => {
  const windowRoute =
    typeof window === "undefined"
      ? {}
      : {
          pathname: window.location.pathname,
          search: window.location.search,
          hash: window.location.hash,
          href: window.location.href,
        };

  return {
    pathname: route?.pathname || windowRoute.pathname || "/",
    search: route?.search || windowRoute.search || "",
    hash: route?.hash || windowRoute.hash || "",
    href: route?.href || windowRoute.href || "",
  };
};

const buildRequester = (user) => ({
  name: user?.name || "",
  email: user?.email || "",
  externalUserId: user?.id || user?.sub || "",
});

const normalizeTicketStatus = (status) => {
  const normalized = String(status || "").trim().toLowerCase();
  if (normalized === "waiting_on_client") return "awaiting_client";
  if (normalized === "in_progress") return "development";
  return normalized;
};

const formatTicketStatus = (status) => {
  const normalized = normalizeTicketStatus(status);
  if (!normalized) return "Unknown";
  return normalized
    .split("_")
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join(" ");
};

function SvgIcon({ children, size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function FeedbackIcon({ size }) {
  return (
    <SvgIcon size={size}>
      <path d="M8 10h8" />
      <path d="M8 14h5" />
      <path d="M6 19l-2 1v-4a3 3 0 0 1-1-2.2V8a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v5.8a4 4 0 0 1-4 4H6Z" />
    </SvgIcon>
  );
}

function CloseIcon({ size }) {
  return (
    <SvgIcon size={size}>
      <path d="m6 6 12 12" />
      <path d="M18 6 6 18" />
    </SvgIcon>
  );
}

function UploadIcon({ size }) {
  return (
    <SvgIcon size={size}>
      <path d="M12 16V4" />
      <path d="m7 9 5-5 5 5" />
      <path d="M5 20h14" />
    </SvgIcon>
  );
}

function CameraIcon({ size }) {
  return (
    <SvgIcon size={size}>
      <path d="M4 8h3l1.5-2h7L17 8h3a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Z" />
      <circle cx="12" cy="13" r="3.5" />
    </SvgIcon>
  );
}

function VideoIcon({ size }) {
  return (
    <SvgIcon size={size}>
      <rect x="3" y="6" width="13" height="12" rx="2" />
      <path d="m16 10 5-3v10l-5-3Z" />
    </SvgIcon>
  );
}

function AlertBox({ tone, children }) {
  return <div className={`sf-alert sf-alert-${tone}`}>{children}</div>;
}

function Field({ label, children }) {
  return (
    <label className="sf-field">
      <span className="sf-fieldLabel">{label}</span>
      {children}
    </label>
  );
}

function DialogButton({
  children,
  className = "",
  icon = null,
  type = "button",
  ...props
}) {
  return (
    <button type={type} className={`sf-button ${className}`.trim()} {...props}>
      {icon}
      <span>{children}</span>
    </button>
  );
}

export default function FeedbackDock({
  apiBasePath = "/api/client-tickets",
  route,
  sourceApp = "web-app",
  user,
}) {
  const fileInputRef = React.useRef(null);
  const recorderRef = React.useRef(null);
  const screenStreamRef = React.useRef(null);
  const micStreamRef = React.useRef(null);
  const chunksRef = React.useRef([]);
  const config = React.useMemo(() => getClientFeedbackConfig(), []);
  const resolvedRoute = React.useMemo(
    () => buildResolvedRoute(route),
    [route?.hash, route?.href, route?.pathname, route?.search]
  );

  const [open, setOpen] = React.useState(false);
  const [kind, setKind] = React.useState("bug");
  const [priority, setPriority] = React.useState("medium");
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [externalReference, setExternalReference] = React.useState("");
  const [attachments, setAttachments] = React.useState([]);
  const [errorMessage, setErrorMessage] = React.useState("");
  const [successMessage, setSuccessMessage] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [isRecording, setIsRecording] = React.useState(false);
  const [isCapturingScreenshot, setIsCapturingScreenshot] = React.useState(false);
  const [includeMic, setIncludeMic] = React.useState(config.allowMic);
  const [viewMode, setViewMode] = React.useState("create");
  const [tickets, setTickets] = React.useState([]);
  const [loadingTickets, setLoadingTickets] = React.useState(false);
  const [respondingTicketId, setRespondingTicketId] = React.useState("");
  const [responseTicketId, setResponseTicketId] = React.useState("");
  const [responseComment, setResponseComment] = React.useState("");
  const hasRequesterIdentity = Boolean(user?.id || user?.sub || user?.email);
  const showDock = !open && !isRecording && !isCapturingScreenshot;

  const loadTickets = React.useCallback(
    async (signal) => {
      if (!hasRequesterIdentity) {
        setTickets([]);
        setLoadingTickets(false);
        setErrorMessage(
          "A signed-in user id or email is required to load your tickets."
        );
        return;
      }

      setLoadingTickets(true);
      setErrorMessage("");

      try {
        const response = await fetch(`${apiBasePath}/mine`, {
          method: "POST",
          headers: {
            "content-type": "application/json",
          },
          body: JSON.stringify({}),
          cache: "no-store",
          signal,
        });
        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload?.message || "Unable to load your tickets.");
        }

        setTickets(Array.isArray(payload?.tickets) ? payload.tickets : []);
      } catch (error) {
        if (error?.name !== "AbortError") {
          setErrorMessage(error?.message || "Unable to load your tickets.");
        }
      } finally {
        if (!signal?.aborted) {
          setLoadingTickets(false);
        }
      }
    },
    [apiBasePath, hasRequesterIdentity]
  );

  React.useEffect(() => {
    return () => {
      stopRecorderIfActive(recorderRef.current);
      stopStream(screenStreamRef.current);
      stopStream(micStreamRef.current);
    };
  }, []);

  React.useEffect(() => {
    if (!successMessage) return undefined;
    const timeout = window.setTimeout(() => {
      setSuccessMessage("");
    }, 6000);
    return () => window.clearTimeout(timeout);
  }, [successMessage]);

  React.useEffect(() => {
    if (!open || viewMode !== "tickets") return undefined;

    const controller = new AbortController();
    loadTickets(controller.signal);
    return () => controller.abort();
  }, [loadTickets, open, viewMode]);

  React.useEffect(() => {
    if (!open) return undefined;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        handleClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const resetForm = React.useCallback(({ preserveSuccess = false } = {}) => {
    setKind("bug");
    setPriority("medium");
    setTitle("");
    setDescription("");
    setExternalReference("");
    setAttachments([]);
    setErrorMessage("");
    if (!preserveSuccess) {
      setSuccessMessage("");
    }
    setIsRecording(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  const handleClose = React.useCallback(() => {
    if (isRecording) {
      stopRecorderIfActive(recorderRef.current);
    }
    setOpen(false);
    setErrorMessage("");
    setResponseTicketId("");
    setResponseComment("");
  }, [isRecording]);

  const appendFiles = React.useCallback(
    (files, sourceType = "manual") => {
      const incomingFiles = Array.from(files || []);
      if (!incomingFiles.length) return;

      setAttachments((prev) => {
        const { accepted, errors } = sanitizeAttachments(
          incomingFiles,
          config,
          prev.length
        );
        if (errors.length) {
          setErrorMessage(errors[0]);
        }

        const nextAttachments = accepted.map((file) => ({
          id:
            typeof crypto !== "undefined" && crypto.randomUUID
              ? crypto.randomUUID()
              : `${Date.now()}-${Math.random()}`,
          file,
          sourceType,
          addedAt: new Date().toISOString(),
        }));

        return [...prev, ...nextAttachments];
      });
    },
    [config]
  );

  const handleFileInputChange = (event) => {
    appendFiles(event.target.files, "manual");
    event.target.value = "";
  };

  const removeAttachment = (attachmentId) => {
    setAttachments((prev) =>
      prev.filter((attachment) => attachment.id !== attachmentId)
    );
  };

  const captureScreenshot = async () => {
    try {
      setErrorMessage("");
      setIsCapturingScreenshot(true);
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false,
      });
      screenStreamRef.current = stream;
      const [track] = stream.getVideoTracks();
      const video = document.createElement("video");
      video.srcObject = new MediaStream([track]);
      video.muted = true;
      video.playsInline = true;
      await video.play();

      if (!video.videoWidth || !video.videoHeight) {
        await waitForVideoReady(video);
      }

      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext("2d");
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/png")
      );

      if (!blob) {
        throw new Error("Unable to create screenshot file.");
      }

      appendFiles(
        [
          blobToFile(
            blob,
            `feedback-screenshot-${Date.now()}.${SCREENSHOT_FILE_EXTENSION}`,
            "image/png"
          ),
        ],
        "screenshot"
      );
    } catch (error) {
      setErrorMessage(
        error?.message || "Unable to capture a screenshot in this browser."
      );
    } finally {
      stopStream(screenStreamRef.current);
      screenStreamRef.current = null;
      setIsCapturingScreenshot(false);
    }
  };

  const stopRecording = React.useCallback(() => {
    stopRecorderIfActive(recorderRef.current);
  }, []);

  const startRecording = async () => {
    try {
      setErrorMessage("");

      if (typeof MediaRecorder === "undefined") {
        throw new Error("Screen recording is not supported in this browser.");
      }

      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
      });

      screenStreamRef.current = screenStream;

      if (includeMic && config.allowMic) {
        try {
          micStreamRef.current = await navigator.mediaDevices.getUserMedia({
            audio: true,
          });
        } catch (_) {
          micStreamRef.current = null;
        }
      }

      const combinedStream = new MediaStream([
        ...screenStream.getVideoTracks(),
        ...screenStream.getAudioTracks(),
        ...(micStreamRef.current?.getAudioTracks?.() || []),
      ]);

      const mimeType = getVideoMimeType();
      const recorder = mimeType
        ? new MediaRecorder(combinedStream, { mimeType })
        : new MediaRecorder(combinedStream);

      recorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data?.size) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onerror = () => {
        setErrorMessage("Screen recording failed to start.");
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "video/webm",
        });

        if (blob.size) {
          const extension =
            recorder.mimeType && recorder.mimeType.includes("mp4") ? "mp4" : "webm";
          appendFiles(
            [
              blobToFile(
                blob,
                `feedback-recording-${Date.now()}.${extension}`,
                blob.type || recorder.mimeType || "video/webm"
              ),
            ],
            "recording"
          );
        }

        stopStream(screenStreamRef.current);
        stopStream(micStreamRef.current);
        screenStreamRef.current = null;
        micStreamRef.current = null;
        recorderRef.current = null;
        chunksRef.current = [];
        setIsRecording(false);
      };

      screenStream.getVideoTracks().forEach((track) => {
        track.addEventListener("ended", () => {
          if (recorder.state !== "inactive") {
            recorder.stop();
          }
        });
      });

      recorder.start(1000);
      setIsRecording(true);
    } catch (error) {
      stopStream(screenStreamRef.current);
      stopStream(micStreamRef.current);
      screenStreamRef.current = null;
      micStreamRef.current = null;
      setIsRecording(false);
      setErrorMessage(
        error?.message || "Unable to start a screen recording."
      );
    }
  };

  const buildMetadata = React.useCallback(() => {
    const now = new Date();
    return {
      sourcePage: `${resolvedRoute.pathname}${resolvedRoute.search}${resolvedRoute.hash || ""}`,
      fullUrl: resolvedRoute.href,
      appEnv: config.appEnv,
      browser: navigator.userAgent,
      platform: navigator.platform,
      language: navigator.language,
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight,
      },
      screen: {
        width: window.screen.width,
        height: window.screen.height,
      },
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
      clientTimestamp: now.toISOString(),
      localTime: now.toString(),
      attachmentCount: attachments.length,
      attachmentKinds: attachments.map((attachment) => ({
        sourceType: attachment.sourceType,
        fileName: attachment.file.name,
        mediaType: getFileKind(attachment.file),
      })),
      sourceApp,
    };
  }, [
    attachments,
    config.appEnv,
    resolvedRoute.hash,
    resolvedRoute.href,
    resolvedRoute.pathname,
    resolvedRoute.search,
    sourceApp,
  ]);

  const submitTicket = async () => {
    if (!title.trim()) {
      setErrorMessage("Title is required.");
      return;
    }

    if (!description.trim()) {
      setErrorMessage("Description is required.");
      return;
    }

    setSubmitting(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const requester = buildRequester(user);

      const createResponse = await fetch(apiBasePath, {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          kind,
          priority,
          title: title.trim(),
          description: description.trim(),
          externalReference: externalReference.trim(),
          requester,
          metadata: buildMetadata(),
        }),
      });

      const createPayload = await createResponse.json();
      if (!createResponse.ok) {
        throw new Error(createPayload?.message || "Unable to submit the ticket.");
      }

      const ticket = createPayload?.ticket;
      if (!ticket?.id) {
        throw new Error("Ticket created, but no ticket id was returned.");
      }

      if (attachments.length) {
        const initResponse = await fetch(
          `${apiBasePath}/${ticket.id}/attachments/init`,
          {
            method: "POST",
            headers: {
              "content-type": "application/json",
            },
            body: JSON.stringify({
              files: attachments.map((attachment) => ({
                fileName: attachment.file.name,
                mimeType: attachment.file.type || "application/octet-stream",
                fileSizeBytes: attachment.file.size,
              })),
            }),
          }
        );

        const initPayload = await initResponse.json();
        if (!initResponse.ok) {
          throw new Error(
            initPayload?.message || "Unable to initialize attachment uploads."
          );
        }

        const uploads = Array.isArray(initPayload?.uploads) ? initPayload.uploads : [];
        if (uploads.length !== attachments.length) {
          throw new Error(
            "Attachment upload initialization returned an unexpected response."
          );
        }

        await Promise.all(
          uploads.map((upload, index) =>
            fetch(upload.signedUrl, {
              method: "PUT",
              headers: {
                "content-type":
                  attachments[index].file.type ||
                  upload.mimeType ||
                  "application/octet-stream",
                "x-upsert": "false",
              },
              body: attachments[index].file,
            }).then(async (response) => {
              if (!response.ok) {
                throw new Error(
                  `Unable to upload ${attachments[index].file.name}.`
                );
              }
            })
          )
        );

        const completeResponse = await fetch(
          `${apiBasePath}/${ticket.id}/attachments/complete`,
          {
            method: "POST",
            headers: {
              "content-type": "application/json",
            },
            body: JSON.stringify({
              uploadedBy: requester,
              attachments: uploads.map((upload, index) => ({
                objectPath: upload.objectPath,
                fileName: upload.fileName || attachments[index].file.name,
                mimeType:
                  upload.mimeType ||
                  attachments[index].file.type ||
                  "application/octet-stream",
                fileSizeBytes:
                  upload.fileSizeBytes || attachments[index].file.size,
                metadata: {
                  sourceType: attachments[index].sourceType,
                  capturedAt: attachments[index].addedAt,
                  originalFileName: attachments[index].file.name,
                },
              })),
            }),
          }
        );

        const completePayload = await completeResponse.json();
        if (!completeResponse.ok) {
          throw new Error(
            completePayload?.message || "Unable to finalize ticket attachments."
          );
        }
      }

      resetForm({ preserveSuccess: true });
      setSuccessMessage(
        `Ticket ${ticket.ticketNumber ? `#${ticket.ticketNumber}` : ""} submitted successfully.`
      );
      setOpen(false);
    } catch (error) {
      setErrorMessage(error?.message || "Unable to submit feedback.");
    } finally {
      setSubmitting(false);
    }
  };

  const respondToTicket = async (ticketId, status) => {
    const comment = responseComment.trim();

    if (status === "development" && !comment) {
      setErrorMessage("Add a comment before declining this ticket.");
      return;
    }

    setRespondingTicketId(ticketId);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const response = await fetch(`${apiBasePath}/${ticketId}/respond`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          status,
          comment: comment || undefined,
        }),
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload?.message || "Unable to update the ticket.");
      }

      const updatedTicket = payload?.ticket;
      setTickets((currentTickets) =>
        currentTickets.map((ticket) =>
          ticket.id === ticketId
            ? {
                ...ticket,
                ...(updatedTicket || {}),
              }
            : ticket
        )
      );
      setResponseTicketId("");
      setResponseComment("");
      setSuccessMessage(
        status === "closed"
          ? "Approved — ticket closed."
          : "Declined — ticket returned to development."
      );
    } catch (error) {
      setErrorMessage(error?.message || "Unable to update the ticket.");
    } finally {
      setRespondingTicketId("");
    }
  };

  if (!config.enabled || !user) {
    return null;
  }

  return (
    <>
      <style>{FEEDBACK_STYLES}</style>

      {showDock ? (
        <>
          {successMessage ? (
            <div className="sf-toast" role="status" aria-live="polite">
              <div className="sf-toastInner">
                <div className="sf-toastMessage">{successMessage}</div>
                <button
                  type="button"
                  className="sf-iconButton"
                  aria-label="Dismiss success message"
                  onClick={() => setSuccessMessage("")}
                >
                  <CloseIcon size={16} />
                </button>
              </div>
            </div>
          ) : null}

          <button
            type="button"
            className="sf-dockButton"
            aria-label="Open feedback"
            onClick={() => {
              setSuccessMessage("");
              setOpen(true);
            }}
          >
            <FeedbackIcon size={18} />
            <span className="sf-dockButtonLabel">Feedback</span>
          </button>
        </>
      ) : null}

      {isRecording ? (
        <div className="sf-recordingDock" role="status" aria-live="polite">
          <div className="sf-recordingDockInner">
            <div className="sf-recordingHeader">
              <span className="sf-recordDot" />
              <div>
                <p className="sf-recordingTitle">Screen recording in progress</p>
                <p className="sf-recordingText">
                  Stop recording to return to the feedback form.
                </p>
              </div>
            </div>

            <DialogButton
              className="sf-button-danger"
              icon={<CloseIcon size={16} />}
              onClick={stopRecording}
            >
              Stop recording
            </DialogButton>
          </div>
        </div>
      ) : null}

      {open && !isCapturingScreenshot && !isRecording ? (
        <div className="sf-overlay" onClick={handleClose}>
          <div
            className="sf-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="feedback-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sf-dialogHeader">
              <h2 id="feedback-dialog-title" className="sf-dialogTitle">
                Surge feedback
              </h2>
              <button
                type="button"
                className="sf-iconButton sf-iconButtonBordered"
                aria-label="Close feedback"
                onClick={handleClose}
              >
                <CloseIcon size={16} />
              </button>
            </div>

            <div className="sf-dialogBody">
              <div className="sf-viewToggle" role="tablist" aria-label="Feedback view">
                <button
                  type="button"
                  role="tab"
                  className="sf-viewToggleButton"
                  aria-selected={viewMode === "create"}
                  onClick={() => {
                    setViewMode("create");
                    setErrorMessage("");
                    setResponseTicketId("");
                    setResponseComment("");
                  }}
                >
                  New ticket
                </button>
                <button
                  type="button"
                  role="tab"
                  className="sf-viewToggleButton"
                  aria-selected={viewMode === "tickets"}
                  onClick={() => {
                    setViewMode("tickets");
                    setErrorMessage("");
                  }}
                >
                  My tickets
                </button>
              </div>

              {errorMessage ? (
                <AlertBox tone="error">{errorMessage}</AlertBox>
              ) : null}
              {successMessage ? (
                <AlertBox tone="success">{successMessage}</AlertBox>
              ) : null}

              {submitting ||
              (viewMode === "tickets" && loadingTickets) ||
              respondingTicketId ? (
                <div className="sf-progress" aria-hidden="true">
                  <div className="sf-progressBar" />
                </div>
              ) : null}

              {viewMode === "create" ? (
                <>
                  <AlertBox tone="info">
                    This sends a structured ticket to the vendor system for{" "}
                    <strong>{resolvedRoute.pathname || "/"}</strong>.
                  </AlertBox>

                  <div className="sf-grid sf-gridTwo">
                <Field label="Type">
                  <div className="sf-selectWrap">
                    <select
                      className="sf-control"
                      value={kind}
                      onChange={(event) => setKind(event.target.value)}
                    >
                      {FEEDBACK_KIND_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </Field>

                <Field label="Priority">
                  <div className="sf-selectWrap">
                    <select
                      className="sf-control"
                      value={priority}
                      onChange={(event) => setPriority(event.target.value)}
                    >
                      {FEEDBACK_PRIORITY_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </Field>
              </div>

              <Field label="Title">
                <input
                  className="sf-control"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Short summary of the problem or request"
                />
              </Field>

              <Field label="External reference">
                <input
                  className="sf-control"
                  value={externalReference}
                  onChange={(event) => setExternalReference(event.target.value)}
                  placeholder="Optional internal ticket or reference id"
                />
              </Field>

              <Field label="Description">
                <textarea
                  className="sf-control sf-controlTextArea"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Describe what happened, what you expected, and any steps to reproduce."
                />
              </Field>

              <div>
                <p className="sf-sectionTitle">Attach evidence</p>
                <div className="sf-actionsRow">
                  <DialogButton
                    className="sf-button-outline"
                    icon={<UploadIcon size={16} />}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Attach files
                  </DialogButton>

                  <input
                    ref={fileInputRef}
                    className="sf-hiddenInput"
                    type="file"
                    accept="image/*,video/*"
                    multiple
                    onChange={handleFileInputChange}
                  />

                  {config.allowScreenshot ? (
                    <DialogButton
                      className="sf-button-outline"
                      icon={<CameraIcon size={16} />}
                      onClick={captureScreenshot}
                    >
                      Capture screenshot
                    </DialogButton>
                  ) : null}

                  {config.allowVideo ? (
                    <DialogButton
                      className={
                        isRecording ? "sf-button-danger" : "sf-button-outline"
                      }
                      icon={
                        isRecording ? (
                          <span className="sf-recordDot" style={{ marginTop: 0 }} />
                        ) : (
                          <VideoIcon size={16} />
                        )
                      }
                      onClick={isRecording ? stopRecording : startRecording}
                    >
                      {isRecording ? "Stop recording" : "Record screen"}
                    </DialogButton>
                  ) : null}

                  {config.allowMic ? (
                    <label className="sf-toggle">
                      <input
                        type="checkbox"
                        className="sf-toggleInput"
                        checked={includeMic}
                        onChange={(event) => setIncludeMic(event.target.checked)}
                      />
                      <span className="sf-toggleTrack">
                        <span className="sf-toggleThumb" />
                      </span>
                      <span>Include microphone</span>
                    </label>
                  ) : null}
                </div>

                <p className="sf-sectionHint">
                  Up to {config.maxAttachments} attachments. Files larger than{" "}
                  {Math.round(config.maxFileSizeBytes / (1024 * 1024))}MB are
                  blocked.
                </p>
              </div>

                  {attachments.length ? (
                    <div className="sf-attachmentList">
                      {attachments.map((attachment) => (
                        <div key={attachment.id} className="sf-attachmentItem">
                          <div className="sf-attachmentBody">
                            <p className="sf-attachmentName">
                              {attachment.file.name}
                            </p>
                            <div className="sf-chipRow">
                              <span className="sf-chip">
                                {buildAttachmentLabel(
                                  attachment.file,
                                  attachment.sourceType
                                )}
                              </span>
                              <span className="sf-chip sf-chipOutline">
                                {`${Math.max(
                                  1,
                                  Math.round(attachment.file.size / 1024)
                                )} KB`}
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            className="sf-iconButton sf-iconButtonBordered"
                            aria-label={`Remove ${attachment.file.name}`}
                            onClick={() => removeAttachment(attachment.id)}
                          >
                            <CloseIcon size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </>
              ) : loadingTickets ? (
                <div className="sf-emptyState" role="status">
                  Loading your tickets…
                </div>
              ) : tickets.length ? (
                <div className="sf-ticketList">
                  {tickets.map((ticket) => {
                    const normalizedStatus = normalizeTicketStatus(ticket.status);
                    const isAwaitingClient =
                      normalizedStatus === "awaiting_client";
                    const isResponding = respondingTicketId === ticket.id;
                    const responseOpen = responseTicketId === ticket.id;

                    return (
                      <article key={ticket.id} className="sf-ticketCard">
                        <div className="sf-ticketHeader">
                          <h3 className="sf-ticketTitle">{ticket.title}</h3>
                          <span
                            className={`sf-ticketStatus sf-ticketStatus-${normalizedStatus}`}
                          >
                            {formatTicketStatus(ticket.status)}
                          </span>
                        </div>
                        <p className="sf-ticketDescription">
                          {ticket.description}
                        </p>

                        {isAwaitingClient ? (
                          responseOpen ? (
                            <div className="sf-ticketResponse">
                              <Field label="Why are you declining this ticket?">
                                <textarea
                                  className="sf-control sf-controlTextArea"
                                  value={responseComment}
                                  onChange={(event) =>
                                    setResponseComment(event.target.value)
                                  }
                                  placeholder="Add the information the development team needs before continuing."
                                  disabled={isResponding}
                                />
                              </Field>
                              <div className="sf-actionsRow">
                                <DialogButton
                                  className="sf-button-outline"
                                  onClick={() =>
                                    respondToTicket(ticket.id, "development")
                                  }
                                  disabled={isResponding}
                                >
                                  Submit decline
                                </DialogButton>
                                <DialogButton
                                  className="sf-button-ghost"
                                  onClick={() => {
                                    setResponseTicketId("");
                                    setResponseComment("");
                                    setErrorMessage("");
                                  }}
                                  disabled={isResponding}
                                >
                                  Cancel
                                </DialogButton>
                              </div>
                            </div>
                          ) : (
                            <div className="sf-ticketResponse">
                              <div className="sf-actionsRow">
                                <DialogButton
                                  className="sf-button-neutral"
                                  onClick={() =>
                                    respondToTicket(ticket.id, "closed")
                                  }
                                  disabled={isResponding}
                                >
                                  Approve
                                </DialogButton>
                                <DialogButton
                                  className="sf-button-outline"
                                  onClick={() => {
                                    setResponseTicketId(ticket.id);
                                    setResponseComment("");
                                    setErrorMessage("");
                                  }}
                                >
                                  Decline
                                </DialogButton>
                              </div>
                            </div>
                          )
                        ) : null}
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="sf-emptyState">You have not raised any tickets.</div>
              )}
            </div>

            <div className="sf-dialogFooter">
              <DialogButton
                className="sf-button-ghost"
                onClick={handleClose}
                disabled={submitting || Boolean(respondingTicketId)}
              >
                {viewMode === "create" ? "Cancel" : "Close"}
              </DialogButton>
              {viewMode === "create" ? (
                <DialogButton
                  className="sf-button-danger"
                  onClick={submitTicket}
                  disabled={submitting || isRecording}
                >
                  Submit ticket
                </DialogButton>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
