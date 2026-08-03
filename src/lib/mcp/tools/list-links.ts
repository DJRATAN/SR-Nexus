import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_links",
  title: "List links",
  description: "List saved links, optionally filtered by search text or category id.",
  inputSchema: {
    search: z.string().optional().describe("Filter links whose title or url contains this text."),
    category_id: z.string().uuid().optional().describe("Only return links in this category."),
    limit: z.number().int().min(1).max(200).optional().describe("Max links to return (default 50)."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ search, category_id, limit }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    }
    const supabase = supabaseForUser(ctx);
    let query = supabase
      .from("links")
      .select("id,title,url,category_id,icon,created_at")
      .order("created_at", { ascending: false })
      .limit(limit ?? 50);
    if (category_id) query = query.eq("category_id", category_id);
    if (search) query = query.or(`title.ilike.%${search}%,url.ilike.%${search}%`);

    const { data, error } = await query;
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return {
      content: [{ type: "text", text: JSON.stringify(data ?? []) }],
      structuredContent: { links: data ?? [] },
    };
  },
});
