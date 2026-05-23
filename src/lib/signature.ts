export async function generateSignature(data: string, timestamp: number) {
    const secret = "K-Tech_Pos-Source_2026-Signature_TopSecret_Key_@20260429";
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
        "raw",
        encoder.encode(secret),
        {
            name: "HMAC",
            hash: "SHA-256",
        },
        false,
        ["sign"]
    );

    const combined = `${data}|${timestamp}`;
    const signatureBuffer = await crypto.subtle.sign(
        "HMAC",
        key,
        encoder.encode(combined)
    );
    const bytes = new Uint8Array(signatureBuffer);
    let binary = "";
    bytes.forEach((b) => {
        binary += String.fromCharCode(b);
    });

    return btoa(binary);
}