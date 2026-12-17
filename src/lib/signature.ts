const SECRET = import.meta.env.VITE_SIGNATURE_SECRET;

if (!SECRET && import.meta.env.PROD) {
  // Fail loudly instead of silently sending invalid signatures.
  console.error("VITE_SIGNATURE_SECRET is not configured");
}

export async function generateSignature(data: string, timestamp: number) {
  if (!SECRET) {
    throw new Error("Signature secret is not configured");
  }

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signatureBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(`${data}|${timestamp}`)
  );

  let binary = "";
  new Uint8Array(signatureBuffer).forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary);
}
