const SIGNATURE_SECRET =
    "K-Tech_Pos-Source_2026-Signature_TopSecret_Key_@20260429";

const encoder = new TextEncoder();

async function createHmacSHA256(
    message: string,
    secret: string
): Promise<string> {
    const cryptoKey = await crypto.subtle.importKey(
        "raw",
        encoder.encode(secret),
        {
            name: "HMAC",
            hash: "SHA-256",
        },
        false,
        ["sign"]
    );

    const signatureBuffer = await crypto.subtle.sign(
        "HMAC",
        cryptoKey,
        encoder.encode(message)
    );

    return btoa(
        String.fromCharCode(...new Uint8Array(signatureBuffer))
    );
}

export const generateRequestSignature = async (
    fullName: string,
    phoneNumber: string
) => {
    const timestamp = Date.now();

    const payload =
        SIGNATURE_SECRET +
        fullName +
        phoneNumber +
        timestamp;

    const signature = await createHmacSHA256(
        payload,
        SIGNATURE_SECRET
    );

    return {
        signature,
        timestamp,
    };
};