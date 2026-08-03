import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_emails",
  title: "List emails",
  description: "List email entries with their subject, sender, status and tags.",
  inputSchema: {
    search: z.string().optional().describe("Filter by subject or sender text."),
    limit: z.number().int().min(1).max(200).optional().describe("Max rows to return (default 50)."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ search, limit }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    }
    const supabase = supabaseForUser(ctx);
    let query = supabase
      .from("emails")
      .select("id,subject,sender,recipient,status,tags,url,created_at")
      .order("created_at", { ascending: false })
      .limit(limit ?? 50);
    if (search) query = query.or(`subject.ilike.%${search}%,sender.ilike.%${search}%`);

    const { data, error } = await query;
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return {
      content: [{ type: "text", text: JSON.stringify(data ?? []) }],
      structuredContent: { emails: data ?? [] },
    };
  },
});
