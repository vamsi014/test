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

  // Fallback to default implementation
  const webResults = await fetchSearchResults(query, 5, extras.fetch);

  console.log(
    `[searchWeb] Got ${webResults.length} results for query: ${query}`,
  );

  if (webResults.length === 0) {
    return [
      {
        name: "No Results",
        description: "Web search returned no results",
        content: `No web search results found for: "${query}". The search service may be unavailable.`,
      },
    ];
  }

  // Track truncated results
  const truncatedResults: string[] = [];

  // Check and truncate each result
  const processedResults = webResults.map((result, index) => {
    if (result.content.length > DEFAULT_WEB_SEARCH_CHAR_LIMIT) {
      truncatedResults.push(
        result.name || result.description || `Result #${index + 1}`,
      );
      return {
        ...result,
        content: result.content.substring(0, DEFAULT_WEB_SEARCH_CHAR_LIMIT),
      };
    }
    return result;
  });

  // Add truncation warning if needed
  if (truncatedResults.length > 0) {
    processedResults.push({
      name: "Truncation warning",
      description: "",
      content: `The content from the following search results was truncated because it exceeded the ${DEFAULT_WEB_SEARCH_CHAR_LIMIT} character limit: ${truncatedResults.join(", ")}. For more detailed information, consider refining your search query.`,
    });
  }

  console.log(
    `[searchWeb] Returning ${processedResults.length} processed results`,
  );

  return processedResults;
};
