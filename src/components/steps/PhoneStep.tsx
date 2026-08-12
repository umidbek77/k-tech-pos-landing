import {useEffect, useState} from "react";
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

    const mapLang = () => {
        switch (lang) {
            case "ru":
                return "RU";
            default:
                return "UZ_LATN";
        }
    };

    const loadCountries = async () => {
        try {
            const res = await fetch(
                "https://api.pos.k-tech.uz/api/v1/countries?page=0&size=100",
                {
                    headers: { lang: mapLang() },
                }
            );
            if (!res.ok) return;
            const data = await res.json();
            const content = data?.content ?? data ?? [];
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
        let interval: NodeJS.Timeout;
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
        const cleanRaw = rawPhone.replace(/\D/g, "");
        if (cleanPrefix.startsWith("+")) {
            return `${cleanPrefix}${cleanRaw}`;
        }
        return `+${cleanPrefix}${cleanRaw}`;
    };

    const checkPhone = async (phone: string) => {
        try {
            const params = new URLSearchParams({ phoneNumber: phone });
            const res = await fetch(
                `https://api.pos.k-tech.uz/api/v1/contract-applications/check-pending-by-phone?${params.toString()}`,
                {
                    headers: { lang: mapLang() },
                }
            );
            if (!res.ok) return null;
            return await res.json();
        } catch (error) {
            console.error("Check phone error:", error);
            return null;
        }
    };

    const handleSendSms = async () => {
        const fullPhone = getFullPhoneNumber();
        if (rawPhone.trim().length < 7) {
            setSmsMessage({
                text: t("form.phone") || "Telefon raqamini to'g'ri kiriting",
                type: "error",
            });
            return;
        }

        setSendingSms(true);
        setSmsMessage(null);

        try {
            const pendingData = await checkPhone(fullPhone);
            if (pendingData?.tenantId) {
                onNext({
                    phoneNumber: fullPhone,
                    countryId: selectedCountryId,
                    tenantId: pendingData.tenantId,
                    invoiceId: pendingData.invoiceId,
                    fullName: pendingData.fullName || "",
                    telegramNick: pendingData.telegramNick || "",
                });
                return;
            }

            const timestamp = Date.now();
            const dataToSign = `${fullPhone}|${timestamp}`;
            const signature = await generateSignature(dataToSign, timestamp);

            const res = await fetch(
                `https://api.pos.k-tech.uz/api/v1/sms/send?signature=${encodeURIComponent(
                    signature
                )}&timestamp=${timestamp}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        lang: mapLang(),
                    },
                    body: JSON.stringify({
                        phoneNumber: fullPhone,
                        messageLanguage: mapLang(),
                    }),
                }
            );

            let data: any = null;
            try {
                data = await res.json();
            } catch {}

            if (res.ok) {
                setIsSmsSent(true);
                setTimer(180);
            } else {
                const errMsg = data?.errorMessage || t("invoice.error");
                setSmsMessage({ text: errMsg, type: "error" });
            }
        } catch (error) {
            console.error("SMS send error:", error);
            setSmsMessage({ text: t("invoice.error"), type: "error" });
        } finally {
            setSendingSms(false);
        }
    };

    const handleVerifySms = async () => {
        if (!smsCode || smsCode.length < 4) return;

        setVerifyingSms(true);
        setSmsMessage(null);
        const fullPhone = getFullPhoneNumber();

        try {
            const res = await fetch(`https://api.pos.k-tech.uz/api/v1/sms/verify`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    lang: mapLang(),
                },
                body: JSON.stringify({
                    phoneNumber: fullPhone,
                    code: smsCode,
                }),
            });

            const data = await res.json();

            if (res.ok && data?.verified !== false) {
                onNext({
                    phoneNumber: fullPhone,
                    countryId: selectedCountryId,
                });
            } else {
                let errText = data?.errorMessage || t("invoice.error");
                if (data?.validationErrors && data.validationErrors.length > 0) {
                    errText = data.validationErrors[0].cause || errText;
                }
                setSmsMessage({ text: errText, type: "error" });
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
                            SMS kod yuborilgan raqam:{" "}
                            <b>{formatMaskedPhone(getFullPhoneNumber())}</b>
                        </Typography>

                        <TextField
                            fullWidth
                            placeholder="SMS kod"
                            value={smsCode}
                            onChange={(e) => setSmsCode(e.target.value)}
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