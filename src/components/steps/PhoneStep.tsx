import {useEffect, useState} from "react";
import {apiRequest, ApiErrorBody, extractApiError, isValidPhone, toApiLang} from "@/lib/api";
import {Box, Button, CircularProgress, FormHelperText, MenuItem, TextField, Typography,} from "@mui/material";
import {ArrowLeft, KeyRound} from "lucide-react";
import {useLanguage} from "@/contexts/LanguageContext";
import {generateSignature} from "@/lib/signature.ts";

interface Country {
    id: number;
    name: string;
    countryCode: string;
    phonePrefix: string;
}

interface PendingResponse {
    tenantId?: number;
    invoiceId?: number;
    fullName?: string;
    telegramNick?: string;
}

interface PhoneStepProps {
    onNext: (phoneData: {
        phoneNumber: string;
        countryId: string;
        tenantId?: number;
        invoiceId?: number;
        fullName?: string;
        telegramNick?: string;
    }) => void;
    onBack?: () => void;
}

const PhoneStep = ({ onNext, onBack }: PhoneStepProps) => {
    const { t, lang } = useLanguage();

    const [countries, setCountries] = useState<Country[]>([]);
    const [selectedCountryId, setSelectedCountryId] = useState<string>("");
    const [phonePrefix, setPhonePrefix] = useState<string>("");
    const [rawPhone, setRawPhone] = useState<string>("");

    const [smsCode, setSmsCode] = useState("");
    const [isSmsSent, setIsSmsSent] = useState(false);
    const [sendingSms, setSendingSms] = useState(false);
    const [verifyingSms, setVerifyingSms] = useState(false);
    const [smsMessage, setSmsMessage] = useState<{
        text: string;
        type: "success" | "error";
    } | null>(null);
    const [timer, setTimer] = useState<number>(0);

    const mapLang = () => toApiLang(lang);

    const loadCountries = async () => {
        try {
            const res = await apiRequest<{ content?: Country[] } | Country[]>("/countries", {
                lang: mapLang(),
                query: { page: 0, size: 100 },
            });
            if (!res.ok || !res.data) return;
            const content: Country[] = Array.isArray(res.data) ? res.data : res.data.content ?? [];
            setCountries(content);

            const uzbekistan = content.find(
                (c: Country) => c.countryCode === "UZ"
            );
            if (uzbekistan) {
                setSelectedCountryId(String(uzbekistan.id));
                setPhonePrefix(uzbekistan.phonePrefix || "+998");
            } else if (content.length > 0) {
                setSelectedCountryId(String(content[0].id));
                setPhonePrefix(content[0].phonePrefix || "");
            }
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        loadCountries();
    }, []);

    useEffect(() => {
        let interval: ReturnType<typeof setInterval> | undefined;
        if (timer > 0) {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        } else if (timer === 0 && isSmsSent) {
            setIsSmsSent(false);
            setSmsCode("");
        }
        return () => clearInterval(interval);
    }, [timer, isSmsSent]);

    const formatTimer = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    };

    const handleCountryChange = (countryId: string) => {
        setSelectedCountryId(countryId);
        const found = countries.find((c) => String(c.id) === countryId);
        if (found) {
            setPhonePrefix(found.phonePrefix);
        }
    };

    const getFullPhoneNumber = () => {
        const cleanPrefix = phonePrefix.trim();
        let cleanRaw = rawPhone.replace(/\D/g, "");
        const prefixDigits = cleanPrefix.replace(/\D/g, "");
        // User typed the country code again (e.g. 998901234567): don't duplicate it.
        if (prefixDigits && cleanRaw.startsWith(prefixDigits) && cleanRaw.length > prefixDigits.length + 7) {
            cleanRaw = cleanRaw.slice(prefixDigits.length);
        }
        if (cleanPrefix.startsWith("+")) {
            return `${cleanPrefix}${cleanRaw}`;
        }
        return `+${cleanPrefix}${cleanRaw}`;
    };

    const checkPhone = async (phone: string) => {
        try {
            const res = await apiRequest<PendingResponse>(
                "/contract-applications/check-pending-by-phone",
                { lang: mapLang(), query: { phoneNumber: phone } }
            );
            return res.ok ? res.data : null;
        } catch (error) {
            console.error("Check phone error:", error);
            return null;
        }
    };

    const handleSendSms = async () => {
        const fullPhone = getFullPhoneNumber();
        if (!isValidPhone(fullPhone)) {
            setSmsMessage({ text: t("form.phoneInvalid"), type: "error" });
            return;
        }

        setSendingSms(true);
        setSmsMessage(null);

        try {
            // Ownership must be proven by SMS before any account data is looked up.
            const timestamp = Date.now();
            const signature = await generateSignature(`${fullPhone}|${timestamp}`, timestamp);

            const res = await apiRequest<ApiErrorBody>(
                `/sms/send?signature=${encodeURIComponent(signature)}&timestamp=${timestamp}`,
                {
                    method: "POST",
                    lang: mapLang(),
                    body: { phoneNumber: fullPhone, messageLanguage: mapLang() },
                }
            );

            if (res.ok) {
                setIsSmsSent(true);
                setTimer(180);
            } else {
                setSmsMessage({ text: extractApiError(res.data, t("invoice.error")), type: "error" });
            }
        } catch (error) {
            console.error("SMS send error:", error);
            setSmsMessage({ text: t("invoice.error"), type: "error" });
        } finally {
            setSendingSms(false);
        }
    };

    const handleVerifySms = async () => {
        if (!/^\d{4,8}$/.test(smsCode)) {
            setSmsMessage({ text: t("form.smsEnterCode"), type: "error" });
            return;
        }

        setVerifyingSms(true);
        setSmsMessage(null);
        const fullPhone = getFullPhoneNumber();

        try {
            const res = await apiRequest<ApiErrorBody & { verified?: boolean }>("/sms/verify", {
                method: "POST",
                lang: mapLang(),
                body: { phoneNumber: fullPhone, code: smsCode },
            });

            if (res.ok && res.data?.verified !== false) {
                // Phone is now verified: safe to look up an unfinished application.
                const pending = await checkPhone(fullPhone);
                if (pending?.tenantId) {
                    onNext({
                        phoneNumber: fullPhone,
                        countryId: selectedCountryId,
                        tenantId: pending.tenantId,
                        invoiceId: pending.invoiceId,
                        fullName: pending.fullName || "",
                        telegramNick: pending.telegramNick || "",
                    });
                } else {
                    onNext({ phoneNumber: fullPhone, countryId: selectedCountryId });
                }
            } else {
                setSmsMessage({ text: extractApiError(res.data, t("invoice.error")), type: "error" });
            }
        } catch {
            setSmsMessage({ text: t("invoice.error"), type: "error" });
        } finally {
            setVerifyingSms(false);
        }
    };

    const formatMaskedPhone = (phone: string) => {
        if (phone.length <= 6) return phone;
        const firstPart = phone.slice(0, 6);
        const lastPart = phone.slice(-2);
        return `${firstPart}*****${lastPart}`;
    };

    const inputSx = {
        "& .MuiOutlinedInput-root": {
            borderRadius: "10px",
            "& fieldset": { borderColor: "divider" },
            "&:hover fieldset": { borderColor: "#22C55E" },
            "&.Mui-focused fieldset": { borderColor: "#22C55E" },
        },
    };

    return (
        <Box
            sx={{
                p: 4,
                borderRadius: 3,
                border: "1px solid",
                borderColor: "divider",
                background: "background.paper",
            }}
        >
            <Typography sx={{ fontSize: 24, fontWeight: 600, mb: 3 }}>
                {isSmsSent
                    ? t("form.smsEnterCode") || "SMS kodni kiriting"
                    : t("form.phone") || "Telefon raqamini tasdiqlash"}
            </Typography>

            <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
                {!isSmsSent ? (
                    <Box
                        sx={{
                            display: "grid",
                            gridTemplateColumns: { xs: "1fr", sm: "140px 1fr" },
                            gap: 1.5,
                        }}
                    >
                        <TextField
                            select
                            value={selectedCountryId}
                            onChange={(e) => handleCountryChange(e.target.value)}
                            sx={inputSx}
                        >
                            {countries.map((c) => (
                                <MenuItem key={c.id} value={String(c.id)}>
                                    {c.countryCode} ({c.phonePrefix})
                                </MenuItem>
                            ))}
                        </TextField>

                        <TextField
                            placeholder="901234567"
                            value={rawPhone}
                            onChange={(e) => setRawPhone(e.target.value)}
                            sx={inputSx}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <Typography
                                            sx={{
                                                mr: 1,
                                                fontWeight: 600,
                                                color: "text.secondary",
                                            }}
                                        >
                                            {phonePrefix}
                                        </Typography>
                                    ),
                                },
                            }}
                        />
                    </Box>
                ) : (
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                        <Typography sx={{ fontSize: "14px", color: "text.secondary" }}>
                            {t("form.smsSentTo")}:{" "}
                            <b>{formatMaskedPhone(getFullPhoneNumber())}</b>
                        </Typography>

                        <TextField
                            fullWidth
                            placeholder={t("form.smsCode")}
                            value={smsCode}
                            onChange={(e) => setSmsCode(e.target.value.replace(/\D/g, "").slice(0, 8))}
                            sx={inputSx}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <KeyRound size={18} style={{ marginRight: 8 }} />
                                    ),
                                },
                            }}
                        />

                        <Typography sx={{ fontSize: "12px", color: "text.secondary", mt: 0.5 }}>
                            {t("form.smsTimeLeft") || "Vaqt qoldi"}: <b>{formatTimer(timer)}</b>
                        </Typography>
                    </Box>
                )}

                {smsMessage && (
                    <FormHelperText
                        sx={{
                            color: smsMessage.type === "success" ? "#16A34A" : "error.main",
                            fontSize: "13px",
                        }}
                    >
                        {smsMessage.text}
                    </FormHelperText>
                )}

                <Box sx={{ display: "flex", gap: 2 }}>
                    {onBack && (
                        <Button
                            variant="outlined"
                            onClick={onBack}
                            startIcon={<ArrowLeft size={18} />}
                            sx={{
                                height: 48,
                                px: 3,
                                borderColor: "#22C55E",
                                color: "#22C55E",
                                textTransform: "none",
                                fontWeight: 600,
                                fontSize: 16,
                                borderRadius: "10px",
                                "&:hover": {
                                    borderColor: "#16A34A",
                                    background: "rgba(34,197,94,0.08)",
                                },
                            }}
                        >
                            {t("common.back") || "Orqaga"}
                        </Button>
                    )}

                    <Button
                        fullWidth
                        disabled={sendingSms || verifyingSms}
                        onClick={isSmsSent ? handleVerifySms : handleSendSms}
                        sx={{
                            height: 48,
                            background: "#16A34A",
                            color: "#fff",
                            fontWeight: 600,
                            borderRadius: "10px",
                            textTransform: "none",
                            "&:hover": { background: "#15803D" },
                            "&.Mui-disabled": { background: "#9CA3AF", color: "#FFFFFF" },
                        }}
                    >
                        {sendingSms || verifyingSms ? (
                            <CircularProgress size={22} color="inherit" />
                        ) : isSmsSent ? (
                            t("common.verify") || "Tasdiqlash"
                        ) : (
                            t("form.smsSend") || "SMS kod yuborish"
                        )}
                    </Button>
                </Box>
            </Box>
        </Box>
    );
};

export default PhoneStep;