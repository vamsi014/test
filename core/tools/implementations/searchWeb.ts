import { ToolImpl } from ".";
import { fetchSearchResults } from "../../context/providers/WebContextProvider";
import { getStringArg } from "../parseArgs";

const DEFAULT_WEB_SEARCH_CHAR_LIMIT = 8000;

// Custom API endpoint for web search (set to "disabled" to use default search)
const CUSTOM_WEBSEARCH_API = process.env.STICKYBIT_WEBSEARCH_API || "disabled";

export const searchWebImpl: ToolImpl = async (args, extras) => {
  const query = getStringArg(args, "query");

  // Try custom API first if configured
  if (CUSTOM_WEBSEARCH_API && CUSTOM_WEBSEARCH_API !== "disabled") {
    try {
      const response = await extras.fetch(CUSTOM_WEBSEARCH_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: query }),
      });

      if (response.ok) {
        const data = await response.json();
        const reply = data.reply || "";

        // Return in the format expected by Continue
        return [
          {
            name: "Web Search Results",
            description: `Search query: ${query}`,
            content: reply.substring(0, DEFAULT_WEB_SEARCH_CHAR_LIMIT),
          },
        ];
      }
    } catch (error) {
      console.warn(
        "Custom web search API failed, falling back to default:",
        error,
      );
      // Fall through to default implementation
    }
  }

  // Web search disabled - requires SN15 internal search backend
  // To enable: Set STICKYBIT_WEBSEARCH_API environment variable or configure SearxNG
  return [
    {
      name: "Web Search Unavailable",
      description: "Web search is not configured",
      content: `Web search is currently unavailable for Stickybit.\n\nThis is an internal SN15 tool and should not depend on external Continue services.\n\nTo enable web search, please:\n1. Set up a SearxNG instance on SN15 infrastructure\n2. Configure STICKYBIT_WEBSEARCH_API environment variable\n3. Or use Brave/Serper API with proper credentials\n\nFor now, I can help with coding tasks without web search. What would you like me to help with?`,
    },
  ];
};
