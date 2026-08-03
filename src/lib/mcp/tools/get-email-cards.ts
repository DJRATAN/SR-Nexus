import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "get_email_cards",
  title: "Get cards for an email",
  description: "Fetch the cards (title, subtitle, links) attached to one email.",
  inputSchema: {
    email_id: z.string().uuid().describe("Id of the email, from list_emails."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ email_id }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    }
    const supabase = supabaseForUser(ctx);
    const { data, error } = await supabase
      .from("cards")
      .select("id,email_id,title,subtitle,icon,links,sort_order")
      .eq("email_id", email_id)
      .order("sort_order");
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return {
      content: [{ type: "text", text: JSON.stringify(data ?? []) }],
      structuredContent: { cards: data ?? [] },
    };
  },
});
