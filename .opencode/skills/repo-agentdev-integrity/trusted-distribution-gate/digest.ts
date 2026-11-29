// SHA-256 digest helper for the trust-root gate (blob digests, protected
// path digests, bootstrap report). Extracted from the removed archive
// builder so the digest primitives no longer depend on archive packing.

import * as crypto from "crypto";

export function computeSha256(bytes: Uint8Array): string {
  const h = crypto.createHash("sha256");
  h.update(bytes);
  return h.digest("hex");
}
