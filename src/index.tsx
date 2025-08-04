import { serve } from "bun";
import index from "./index.html";

interface CalcomEventType {
  id: number;
  title: string;
  slug: string;
  lengthInMinutes: number;
  description?: string;
  beforeEventBuffer?: number;
  afterEventBuffer?: number;
  minimumBookingNotice?: number;
  slotInterval?: number;
  bookingLimitsCount?: {
    count: number;
    duration: string;
  };
  onlyShowFirstAvailableSlot?: boolean;
  disableGuests?: boolean;
  requiresBookerEmailVerification?: boolean;
  hideCalendarNotes?: boolean;
  hideCalendarEventDetails?: boolean;
  hideOrganizerEmail?: boolean;
  lockTimeZoneToggleOnBookingPage?: boolean;
  scheduleId?: number;
  color?: string;
}

const server = serve({
  port: 3006,
  routes: {
    // Serve index.html for all unmatched routes.
    "/*": index,

    // Handle favicon to avoid 404 errors
    "/favicon.ico": () => new Response("", { status: 204 }),

    // API Config endpoint
    "/api/config": async () => {
      return Response.json({
        apiUrl: process.env.CALCOM_API_URL || "https://api.cal.com/v2",
        hasApiKey: !!process.env.CALCOM_API_KEY,
      });
    },

    // Proxy Cal.com API calls
    "/api/calcom/*": async req => {
      // Remove /api/calcom prefix and handle v2 duplication
      const url = new URL(req.url);
      let calcomPath = url.pathname.replace("/api/calcom", "");
      
      // If the API URL already ends with /v2, don't add it again
      const baseUrl = process.env.CALCOM_API_URL || "https://api.cal.com";
      if (baseUrl.endsWith("/v2") && calcomPath.startsWith("/v2")) {
        calcomPath = calcomPath.replace("/v2", "");
      }
      
      const calcomUrl = `${baseUrl}${calcomPath}${url.search}`;
      console.log(`Proxying: ${url.pathname} -> ${calcomUrl}`);
      
      if (!process.env.CALCOM_API_KEY) {
        return Response.json(
          { error: "CALCOM_API_KEY not configured" },
          { status: 500 }
        );
      }
      
      try {
        const response = await fetch(calcomUrl, {
          method: req.method,
          headers: {
            "Authorization": `Bearer ${process.env.CALCOM_API_KEY}`,
            "cal-api-version": "2024-06-14",
            "Content-Type": "application/json",
          },
          body: req.method !== "GET" ? await req.text() : undefined,
        });

        const data = await response.text();
        
        return new Response(data, {
          status: response.status,
          headers: {
            "Content-Type": "application/json",
          },
        });
      } catch (error) {
        console.error("Cal.com API Error:", error);
        return Response.json(
          { error: error instanceof Error ? error.message : "Unknown error" },
          { status: 500 }
        );
      }
    },
  },

  development: process.env.NODE_ENV !== "production" && {
    // Enable browser hot reloading in development
    hmr: true,

    // Echo console logs from the browser to the server
    console: true,
  },
});

console.log(`🚀 Cal.com Manager running at ${server.url}`);
console.log(`📡 Using Cal.com API: ${process.env.CALCOM_API_URL || "https://api.cal.com"}`);
console.log(`🔑 API Key configured: ${process.env.CALCOM_API_KEY ? "✅" : "❌"}`);
