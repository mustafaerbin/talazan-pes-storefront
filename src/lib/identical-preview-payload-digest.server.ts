import { createHash } from "node:crypto";
import { identicalPreviewPayloadJson } from "@/lib/shared-identical-preview-payload";

export function identicalPreviewPayloadDigest(): string {
  return createHash("sha256").update(identicalPreviewPayloadJson()).digest("hex");
}