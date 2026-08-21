import { NextResponse } from "next/server";
import {
  buildRequester,
  buildUploadedBy,
  classifyMediaType,
  getFeedbackServerConfig,
  normalizeTicketKind,
  normalizeTicketPriority,
  postSignedVendorJson,
} from "../server/surgeFeedback.js";

const resolveRouteParams = async (params) => {
  if (!params) return {};
  return typeof params.then === "function" ? await params : params;
};

const resolveRequester = async (request, body, resolver) =>
  buildRequester(
    typeof resolver === "function" ? await resolver(request) : body?.requester
  );

const hasRequesterIdentity = (requester) =>
  Boolean(requester?.externalUserId || requester?.email);

export const createCreateTicketHandler =
  ({ sourceApp = "web-app", resolveUser } = {}) =>
  async function POST(request) {
    try {
      const body = await request.json();
      const { defaultPriority } = getFeedbackServerConfig();
      const title = String(body?.title || "").trim();
      const description = String(body?.description || "").trim();
      const requester = await resolveRequester(request, body, resolveUser);

      if (!title) {
        return NextResponse.json(
          { message: "Title is required." },
          { status: 400 }
        );
      }

      if (!description) {
        return NextResponse.json(
          { message: "Description is required." },
          { status: 400 }
        );
      }

      const payload = {
        title,
        description,
        kind: normalizeTicketKind(body?.kind),
        priority: normalizeTicketPriority(body?.priority, defaultPriority),
        externalReference: String(body?.externalReference || "").trim() || undefined,
        requester,
        metadata: {
          source: sourceApp,
          ...((body?.metadata && typeof body.metadata === "object")
            ? body.metadata
            : {}),
        },
      };

      const response = await postSignedVendorJson("/api/client-tickets", payload);
      return NextResponse.json(response, { status: 200 });
    } catch (error) {
      return NextResponse.json(
        {
          message: error?.message || "Unable to create ticket.",
          error: error?.payload || null,
        },
        { status: error?.status || 500 }
      );
    }
  };

export const createListTicketsHandler =
  ({ resolveUser } = {}) =>
  async function POST(request) {
    try {
      const body = await request.json();

      if (typeof resolveUser !== "function") {
        return NextResponse.json(
          { message: "createListTicketsHandler requires resolveUser." },
          { status: 500 }
        );
      }

      const requester = await resolveRequester(request, body, resolveUser);

      if (!hasRequesterIdentity(requester)) {
        return NextResponse.json(
          { message: "A signed-in user id or email is required." },
          { status: 400 }
        );
      }

      const response = await postSignedVendorJson("/api/client-tickets/mine", {
        requester,
      });
      return NextResponse.json(response, { status: 200 });
    } catch (error) {
      return NextResponse.json(
        {
          message: error?.message || "Unable to load tickets.",
          error: error?.payload || null,
        },
        { status: error?.status || 500 }
      );
    }
  };

export const createRespondToTicketHandler =
  ({ resolveUser } = {}) =>
  async function POST(request, context = {}) {
    try {
      const { ticketId } = await resolveRouteParams(context?.params);
      const body = await request.json();

      if (typeof resolveUser !== "function") {
        return NextResponse.json(
          { message: "createRespondToTicketHandler requires resolveUser." },
          { status: 500 }
        );
      }

      const requester = await resolveRequester(request, body, resolveUser);
      const status = String(body?.status || "").trim().toLowerCase();
      const comment = String(body?.comment || "").trim();

      if (!ticketId) {
        return NextResponse.json(
          { message: "Ticket id is required." },
          { status: 400 }
        );
      }

      if (!hasRequesterIdentity(requester)) {
        return NextResponse.json(
          { message: "A signed-in user id or email is required." },
          { status: 400 }
        );
      }

      if (!["closed", "development"].includes(status)) {
        return NextResponse.json(
          { message: "Status must be closed or development." },
          { status: 400 }
        );
      }

      if (status === "development" && !comment) {
        return NextResponse.json(
          {
            message:
              "A comment is required when returning a ticket to development.",
          },
          { status: 400 }
        );
      }

      const response = await postSignedVendorJson(
        `/api/client-tickets/${ticketId}/respond`,
        {
          requester,
          status,
          comment: comment || undefined,
        }
      );
      return NextResponse.json(response, { status: 200 });
    } catch (error) {
      return NextResponse.json(
        {
          message: error?.message || "Unable to update the ticket.",
          error: error?.payload || null,
        },
        { status: error?.status || 500 }
      );
    }
  };

export const createInitAttachmentHandler = () =>
  async function POST(request, context = {}) {
    try {
      const { ticketId } = await resolveRouteParams(context?.params);
      const body = await request.json();
      const files = Array.isArray(body?.files) ? body.files : [];

      if (!ticketId) {
        return NextResponse.json(
          { message: "Ticket id is required." },
          { status: 400 }
        );
      }

      if (!files.length) {
        return NextResponse.json(
          { message: "At least one file is required." },
          { status: 400 }
        );
      }

      const payload = {
        files: files.map((file) => ({
          fileName: String(file?.fileName || "").trim(),
          mimeType: String(file?.mimeType || "").trim(),
          fileSizeBytes: Number(file?.fileSizeBytes || 0),
        })),
      };

      const response = await postSignedVendorJson(
        `/api/client-tickets/${ticketId}/attachments/init`,
        payload
      );
      return NextResponse.json(response, { status: 200 });
    } catch (error) {
      return NextResponse.json(
        {
          message: error?.message || "Unable to initialize attachment uploads.",
          error: error?.payload || null,
        },
        { status: error?.status || 500 }
      );
    }
  };

export const createCompleteAttachmentHandler = () =>
  async function POST(request, context = {}) {
    try {
      const { ticketId } = await resolveRouteParams(context?.params);
      const body = await request.json();
      const attachments = Array.isArray(body?.attachments) ? body.attachments : [];

      if (!ticketId) {
        return NextResponse.json(
          { message: "Ticket id is required." },
          { status: 400 }
        );
      }

      if (!attachments.length) {
        return NextResponse.json(
          { message: "At least one attachment is required." },
          { status: 400 }
        );
      }

      const payload = {
        uploadedBy: buildUploadedBy(body?.uploadedBy),
        attachments: attachments.map((attachment) => ({
          objectPath: String(attachment?.objectPath || "").trim(),
          fileName: String(attachment?.fileName || "").trim(),
          mimeType: String(attachment?.mimeType || "").trim(),
          fileSizeBytes: Number(attachment?.fileSizeBytes || 0),
          mediaType: classifyMediaType(attachment?.mimeType),
          metadata:
            attachment?.metadata && typeof attachment.metadata === "object"
              ? attachment.metadata
              : {},
        })),
      };

      const response = await postSignedVendorJson(
        `/api/client-tickets/${ticketId}/attachments/complete`,
        payload
      );
      return NextResponse.json(response, { status: 200 });
    } catch (error) {
      return NextResponse.json(
        {
          message: error?.message || "Unable to finalize attachments.",
          error: error?.payload || null,
        },
        { status: error?.status || 500 }
      );
    }
  };
