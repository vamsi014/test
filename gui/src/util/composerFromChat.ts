import type { IDE } from "core";
import { FileEditRequest } from "core/composer/types";
import { inferResolvedUriFromRelativePath } from "core/util/ideUtils";

/** Models often emit: `// filepath: src/foo.ts` */
const FILEPATH_HINT =
  /^(?:\/\/|#|;|,|\*|--)\s*(?:file|filepath|path)\s*[:=]\s*(.+?)\s*$/im;

/**
 * Extract code fences from an assistant message and build composer file-edit requests.
 * Supports ` ```lang:path/to/file`, ` ```path/to/file`, and `filepath:` hints in the block body.
 */
export async function collectComposerFileEditsFromMessage(
  messageContent: string,
  ide: IDE,
  options: {
    relativeFilepath?: string;
    fallbackCodeBlock?: string;
  } = {},
): Promise<FileEditRequest[]> {
  const content =
    typeof messageContent === "string"
      ? messageContent
      : JSON.stringify(messageContent);

  const fileEdits: FileEditRequest[] = [];

  const blockRegex = /```([^\n]*)\n([\s\S]*?)```/g;
  let match: RegExpExecArray | null;

  while ((match = blockRegex.exec(content)) !== null) {
    const infoLine = match[1].trim();
    const code = match[2].trim();
    if (!code) continue;

    let rawPath: string | undefined;

    const colon = infoLine.indexOf(":");
    if (colon >= 0) {
      rawPath = infoLine.slice(colon + 1).trim();
    } else if (infoLine && /[./\\]/.test(infoLine)) {
      rawPath = infoLine;
    }

    if (!rawPath) {
      const hint = code.split("\n").slice(0, 8).join("\n").match(FILEPATH_HINT);
      if (hint?.[1]) {
        rawPath = hint[1].trim();
      }
    }

    if (!rawPath && options.relativeFilepath) {
      rawPath = await inferResolvedUriFromRelativePath(
        options.relativeFilepath,
        ide,
      );
    }

    if (!rawPath) {
      const currentFile = await ide.getCurrentFile();
      rawPath = currentFile?.path;
    }

    if (!rawPath) continue;

    const resolved = rawPath.startsWith("file:")
      ? rawPath
      : await inferResolvedUriFromRelativePath(rawPath, ide);

    const exists = await ide.fileExists(resolved);
    fileEdits.push({
      filepath: resolved,
      content: code,
      action: exists ? "edit" : "create",
      description: `Update ${resolved.split("/").pop() ?? resolved}`,
    });
  }

  if (fileEdits.length === 0 && options.fallbackCodeBlock) {
    const trimmed = options.fallbackCodeBlock.trim();
    if (trimmed) {
      let targetPath: string | undefined;
      if (options.relativeFilepath) {
        targetPath = await inferResolvedUriFromRelativePath(
          options.relativeFilepath,
          ide,
        );
      } else {
        const currentFile = await ide.getCurrentFile();
        targetPath = currentFile?.path;
      }
      if (targetPath) {
        const exists = await ide.fileExists(targetPath);
        fileEdits.push({
          filepath: targetPath,
          content: trimmed,
          action: exists ? "edit" : "create",
        });
      }
    }
  }

  return fileEdits;
}
