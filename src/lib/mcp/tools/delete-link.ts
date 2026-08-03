import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "delete_link",
  title: "Delete link",
  description: "Permanently delete a link by id. Requires admin rights in the app.",
  inputSchema: {
    id: z.string().uuid().describe("Id of the link to delete."),
  },
  annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: false },
  handler: async ({ id }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    }
    const supabase = supabaseForUser(ctx);
    const { data, error } = await supabase.from("links").delete().eq("id", id).select();
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    if (!data || data.length === 0) {
      return {
        content: [{ type: "text", text: "No link deleted — it does not exist or you lack permission." }],
        isError: true,
      };
    }
    return {
      content: [{ type: "text", text: `Deleted link ${id}` }],
      structuredContent: { deleted: data[0] },
    };
  },
});
