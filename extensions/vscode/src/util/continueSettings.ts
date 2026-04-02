import * as vscode from "vscode";

import { EXTENSION_NAME } from "core/control-plane/env";

/**
 * Reads a boolean from `continue.*` contributed settings. Tries both the
 * section API and the full setting id so mis-resolution in some hosts cannot
 * silently drop the value.
 */
export function getContinueBoolean(
  key: string,
  defaultValue: boolean,
): boolean {
  const section = vscode.workspace.getConfiguration(EXTENSION_NAME);
  const fromSection = section.get<boolean>(key);
  if (typeof fromSection === "boolean") {
    return fromSection;
  }
  const fullKey = `${EXTENSION_NAME}.${key}`;
  const fromRoot = vscode.workspace.getConfiguration().get<boolean>(fullKey);
  if (typeof fromRoot === "boolean") {
    return fromRoot;
  }
  return defaultValue;
}

/** String setting; empty string if unset. */
export function getContinueString(key: string, defaultValue = ""): string {
  const section = vscode.workspace.getConfiguration(EXTENSION_NAME);
  const fromSection = section.get<string>(key);
  if (typeof fromSection === "string") {
    return fromSection;
  }
  const fullKey = `${EXTENSION_NAME}.${key}`;
  const fromRoot = vscode.workspace.getConfiguration().get<string>(fullKey);
  if (typeof fromRoot === "string") {
    return fromRoot;
  }
  return defaultValue;
}

export function getContinueNumber(key: string, defaultValue: number): number {
  const section = vscode.workspace.getConfiguration(EXTENSION_NAME);
  const fromSection = section.get<number>(key);
  if (typeof fromSection === "number" && !Number.isNaN(fromSection)) {
    return fromSection;
  }
  const fullKey = `${EXTENSION_NAME}.${key}`;
  const fromRoot = vscode.workspace.getConfiguration().get<number>(fullKey);
  if (typeof fromRoot === "number" && !Number.isNaN(fromRoot)) {
    return fromRoot;
  }
  return defaultValue;
}
