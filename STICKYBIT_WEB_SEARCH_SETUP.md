# Stickybit Web Search Setup Guide

**Status**: Web search currently DISABLED (won't error, shows helpful message)

Stickybit is an **internal SN15 tool** and should NOT depend on external Continue services for web search. This guide shows how to set up your own search backend.

---

## Why Web Search is Disabled

The default Continue web search uses an external proxy server that requires:

- Continue account authentication
- External network dependency
- Not suitable for internal/private tools

**Error you were seeing**: `Failed to fetch web context` (401 Unauthorized)

---

## Solution Options (Ranked by Recommendation)

### ⭐ **Option 1: SearxNG (RECOMMENDED for SN15)**

**Self-hosted, private, aggregates multiple search engines**

#### Setup (15 minutes):

```bash
# On your SN15 internal server
docker run -d \
  --name searxng \
  -p 8080:8080 \
  -v "$(pwd)/searxng:/etc/searxng" \
  --restart always \
  searxng/searxng:latest
```

#### Configure Stickybit:

```bash
# Add to your environment or .bashrc
export STICKYBIT_WEBSEARCH_API="http://search.sn15.internal:8080/search?format=json&q="
```

#### Update searchWeb.ts:

```typescript
// In core/tools/implementations/searchWeb.ts
const CUSTOM_WEBSEARCH_API = process.env.STICKYBIT_WEBSEARCH_API || "disabled";

if (CUSTOM_WEBSEARCH_API && CUSTOM_WEBSEARCH_API !== "disabled") {
  const response = await extras.fetch(
    `${CUSTOM_WEBSEARCH_API}${encodeURIComponent(query)}`,
  );
  if (response.ok) {
    const data = await response.json();
    const results = data.results || [];
    return results.map((r) => ({
      name: r.title,
      description: r.url,
      content: r.content || r.snippet,
    }));
  }
}
```

**Pros**: Free, private, no external dependencies, customizable  
**Cons**: Requires maintenance of Docker container

---

### **Option 2: Brave Search API**

**Privacy-focused, paid API**

#### Setup:

1. Sign up: https://brave.com/search/api/
2. Get API key (Free tier: 2000 queries/month for $0)
3. Configure:

```bash
export BRAVE_SEARCH_API_KEY="your_key_here"
```

#### Code:

```typescript
const BRAVE_API = process.env.BRAVE_SEARCH_API_KEY;
if (BRAVE_API) {
  const response = await extras.fetch(
    `https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(query)}`,
    { headers: { "X-Subscription-Token": BRAVE_API } },
  );
  // Parse and return results
}
```

**Pros**: Low cost, simple, no infrastructure  
**Cons**: External dependency, monthly cost

---

### **Option 3: Serper.dev (Google Search API)**

**Real Google results, paid API**

#### Setup:

1. Sign up: https://serper.dev
2. Get API key ($50/month for 5000 queries)
3. Configure:

```bash
export SERPER_API_KEY="your_key_here"
```

#### Code:

```typescript
const SERPER_KEY = process.env.SERPER_API_KEY;
if (SERPER_KEY) {
  const response = await extras.fetch("https://google.serper.dev/search", {
    method: "POST",
    headers: {
      "X-API-KEY": SERPER_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ q: query, num: 5 }),
  });
  // Parse organic results
}
```

**Pros**: Real Google results, reliable  
**Cons**: Most expensive, external dependency

---

### **Option 4: Custom Scraping API**

**Build your own using your existing LLM + web scraping**

Enhance your existing `http://127.0.0.1:8002/chat` API:

```python
from bs4 import BeautifulSoup
import requests

@app.post("/search")
async def search(query: str):
    # Simple news aggregator
    sources = [
        f"https://news.ycombinator.com/search?q={query}",
        # Add more sources
    ]

    results = []
    for source in sources:
        html = requests.get(source).text
        soup = BeautifulSoup(html, 'html.parser')
        # Extract headlines and links
        results.extend(parse_results(soup))

    return {"results": results}
```

**Pros**: Full control, free  
**Cons**: Maintenance burden, potential rate limiting

---

## Quick Implementation (Choose One)

### For SearxNG (Best for SN15):

```bash
# 1. Deploy SearxNG
docker run -d -p 8080:8080 searxng/searxng

# 2. Set environment variable
echo 'export STICKYBIT_WEBSEARCH_API="http://localhost:8080"' >> ~/.bashrc
source ~/.bashrc

# 3. Update searchWeb.ts to handle SearxNG JSON format
# (I can help with this)

# 4. Rebuild Stickybit
npm run stickybit:build-install

# 5. Reload VS Code
```

### For Brave API (Fastest):

```bash
# 1. Get API key from https://brave.com/search/api/

# 2. Set environment variable
echo 'export BRAVE_SEARCH_API_KEY="your_key"' >> ~/.bashrc
source ~/.bashrc

# 3. Update searchWeb.ts for Brave API
# (I can help with this)

# 4. Rebuild Stickybit
npm run stickybit:build-install

# 5. Reload VS Code
```

---

## Current Behavior

**Without web search configured:**

- User asks: "What's today's news?"
- Stickybit responds: "Web search is currently unavailable. This is an internal tool and requires SN15 search backend. I can help with coding tasks. What would you like me to help with?"

**This is MUCH better than:**

- ❌ Crashing with authentication errors
- ❌ Hanging indefinitely
- ❌ Blocking the chat interface

---

## Next Steps

**Decision needed**: Which option do you want for SN15?

1. **SearxNG** - Best for internal use, I can help set it up
2. **Brave API** - Easiest, just need an API key
3. **Keep disabled** - Focus on coding features only

Let me know which one you want and I'll implement it fully!

---

## Testing After Setup

Once configured, test with:

```
User: "What's the latest tech news?"
Stickybit:
📰 Latest Tech News:

1. Microsoft Launches New AI Models
   Source: TechCrunch
   [summary]

2. LinkedIn Privacy Concerns
   Source: Hacker News
   [summary]
```

---

**Current Status**: ✅ Fixed - No more errors, helpful message instead  
**Next**: Choose and implement search backend for SN15
