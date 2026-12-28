import { auth, defineMcp } from "@lovable.dev/mcp-js";
import listLinks from "./tools/list-links";
import listCategories from "./tools/list-categories";
import createLink from "./tools/create-link";
import deleteLink from "./tools/delete-link";
import listEmails from "./tools/list-emails";
import getEmailCards from "./tools/get-email-cards";

const projectRef = import.meta.env['VITE_SUPABASE_PROJECT_ID'] ?? "project-ref-unset";

export default defineMcp({
  name: "sr-nexus",
  title: "SR Nexus",
  version: "0.1.0",
  instructions:
    "Tools for SR Nexus, a link and email card workspace. Use list_categories and list_links to browse saved links, create_link/delete_link to manage them (admin only), and list_emails plus get_email_cards to read email entries and their cards.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [listLinks, listCategories, createLink, deleteLink, listEmails, getEmailCards],
});
