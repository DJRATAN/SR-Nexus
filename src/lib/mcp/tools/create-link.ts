import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "create_link",
  title: "Create link",
  description: "Save a new link. Requires admin rights in the app.",
  inputSchema: {
    title: z.string().trim().min(1).describe("Display title for the link."),
    url: z.string().trim().min(1).describe("Full URL, including https://"),
    category_id: z.string().uuid().optional().describe("Category id from list_categories."),
    icon: z.string().trim().optional().describe("Optional icon name or emoji."),
  },
  annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  handler: async ({ title, url, category_id, icon }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    }
    const supabase = supabaseForUser(ctx);
    const { data, error } = await supabase
      .from("links")
      .insert({ title, url, category_id: category_id ?? null, icon: icon ?? null })
      .select()
      .single();
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return {
      content: [{ type: "text", text: JSON.stringify(data) }],
      structuredContent: { link: data },
    };
  },
});
