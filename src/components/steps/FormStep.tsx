import {useEffect, useState} from "react";
import {
    Box,
    Button,
    CircularProgress,
    FormHelperText,
    IconButton,
    InputAdornment,
    MenuItem,
    TextField,
    Typography,
} from "@mui/material";
import {Building2, CheckCircle2, KeyRound, MapPin, Phone, SendHorizontal, User,} from "lucide-react";
import {useLanguage} from "@/contexts/LanguageContext";
import {generateSignature} from "@/lib/signature.ts";
import {z} from "zod";

interface Country {
    id: number;
    name: string;
    countryCode: string;
    phonePrefix: string;
}

const FormStep = ({ onNext }: {
    onNext: (
        tenantId: number,
        existingInvoiceId?: number,
        contractData?: { fullName: string; telegramNick?: string }
    ) => void;
}) => {
    const { t, lang } = useLanguage();

    const [form, setForm] = useState({
        fullName: "",
        phoneNumber: "",
        telegramNick: "",
        address: "",
        description: "",
        tenantName: "",
        inn: "",
        bankAccount: "",
        mfo: "",
        receiptHeader: "",
        receiptFooter: "",
        countryId: "",
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(false);
    const [checkingPhone, setCheckingPhone] = useState(false);
    const [countries, setCountries] = useState<Country[]>([]);

    const [smsCode, setSmsCode] = useState("");
    const [isSmsSent, setIsSmsSent] = useState(false);
    const [sendingSms, setSendingSms] = useState(false);
    const [verifyingSms, setVerifyingSms] = useState(false);
    const [isPhoneVerified, setIsPhoneVerified] = useState(false);
    const [smsMessage, setSmsMessage] = useState<{
        text: string;
        type: "success" | "error";
    } | null>(null);
    const [timer, setTimer] = useState<number>(0);

    const schema = z.object({
        fullName: z.string().min(2),
        phoneNumber: z.string().min(9),
        address: z.string().min(2),
        tenantName: z.string().min(2),
        telegramNick: z.string().optional(),
        description: z.string().optional(),
        inn: z.string().optional(),
        bankAccount: z.string().optional(),
        mfo: z.string().optional(),
        receiptHeader: z.string().optional(),
        receiptFooter: z.string().optional(),
        countryId: z.string().min(1),
    });

    const mapLang = () => {
        switch (lang) {
            case "ru":
                return "RU";
            default:
                return "UZ_LATN";
        }
    };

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

    const checkPhone = async (phone: string) => {
        try {
            const res = await fetch(
                `https://dev.api.pos.k-tech.uz/api/v1/contract-applications/check-pending-by-phone?phoneNumber=${phone}`,
                {
                    headers: { lang: mapLang() },
                }
            );

            if (!res.ok) return null;
            return await res.json();
        } catch {
            return null;
        }
    };

    const loadCountries = async () => {
        try {
            const res = await fetch(
                "https://dev.api.pos.k-tech.uz/api/v1/countries?page=0&size=100",
                {
                    headers: {
                        lang: mapLang(),
                    },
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
                setForm((prev) => ({
                    ...prev,
                    countryId: String(uzbekistan.id),
                }));
            }
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        loadCountries();
    }, []);

    useEffect(() => {
        const phone = form.phoneNumber;

        if (!phone || phone.length < 9) return;

        const timeout = setTimeout(async () => {
            setCheckingPhone(true);

            const data = await checkPhone(phone);

            setCheckingPhone(false);

            if (data?.tenantId) {
                onNext(data.tenantId, data.invoiceId, {
                    fullName: form.fullName || data.fullName || "",
                    telegramNick: form.telegramNick || data.telegramNick || "",
                });
            }
        }, 600);

        return () => clearTimeout(timeout);
    }, [form.phoneNumber]);

    const handleSendSms = async () => {
        if (!form.phoneNumber || form.phoneNumber.length < 9) {
            setErrors((prev) => ({
                ...prev,
                phoneNumber: t("form.phone"),
            }));
            return;
        }

        setSendingSms(true);
        setSmsMessage(null);

        try {
            const timestamp = Date.now();
            const dataToSign = `${form.phoneNumber}|${timestamp}`;
            const signature = await generateSignature(dataToSign, timestamp);

            const res = await fetch(
                `https://dev.api.pos.k-tech.uz/api/v1/sms/send?signature=${encodeURIComponent(
                    signature
                )}&timestamp=${timestamp}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        lang: mapLang(),
                    },
                    body: JSON.stringify({
                        phoneNumber: form.phoneNumber,
                        messageLanguage: mapLang(),
                    }),
                }
            );

            const data = await res.json();

            if (res.ok) {
                setIsSmsSent(true);
                setTimer(180);
            } else {
                const errMsg = data?.errorMessage || t("invoice.error");
                setSmsMessage({ text: errMsg, type: "error" });
            }
        } catch {
            setSmsMessage({ text: t("invoice.error"), type: "error" });
        } finally {
            setSendingSms(false);
        }
    };

    const handleVerifySms = async () => {
        if (!smsCode || smsCode.length < 4) return;

        setVerifyingSms(true);
        setSmsMessage(null);

        try {
            const res = await fetch(`https://dev.api.pos.k-tech.uz/api/v1/sms/verify`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    lang: mapLang(),
                },
                body: JSON.stringify({
                    phoneNumber: form.phoneNumber,
                    code: smsCode,
                }),
            });

            const data = await res.json();

            if (res.ok && data?.verified !== false) {
                setIsPhoneVerified(true);
                setIsSmsSent(false);
                setSmsMessage({
                    text: data?.message || t("form.smsVerified"),
                    type: "success",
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

    const handleSubmit = async () => {
        if (!isPhoneVerified) {
            setSmsMessage({
                text: t("form.smsVerifyNotice"),
                type: "error",
            });
            return;
        }

        const result = schema.safeParse(form);

        if (!result.success) {
            const err: Record<string, string> = {};
            result.error.issues.forEach((e) => {
                err[e.path[0] as string] = e.message;
            });
            setErrors(err);
            return;
        }

        setErrors({});
        setLoading(true);

        try {
            const check = await checkPhone(form.phoneNumber);

            if (check?.tenantId) {
                onNext(check.tenantId, check.invoiceId, {
                    fullName: form.fullName,
                    telegramNick: form.telegramNick,
                });
                return;
            }

            const timestamp = Date.now();
            const dataToSign = `${form.fullName}|${form.phoneNumber}`;
            const signature = await generateSignature(dataToSign, timestamp);

            const res = await fetch(
                `https://dev.api.pos.k-tech.uz/api/v1/contract-applications/contract-with-tenant?timestamp=${timestamp}&signature=${encodeURIComponent(
                    signature
                )}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        lang: mapLang(),
                    },
                    body: JSON.stringify({
                        ...form,
                        countryId: Number(form.countryId),
                    }),
                }
            );

            if (!res.ok) throw new Error();

            const data = await res.json();
            onNext(data.tenantId, undefined, {
                fullName: form.fullName,
                telegramNick: form.telegramNick,
            });
        } catch {
            alert(t("invoice.error"));
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (key: string, value: string) => {
        if (key === "phoneNumber") {
            setIsPhoneVerified(false);
            setIsSmsSent(false);
            setSmsMessage(null);
        }
        setForm((p) => ({ ...p, [key]: value }));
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
                {t("form.title")}
            </Typography>

            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                    gap: 2,
                }}
            >
                <TextField
                    placeholder={t("form.name")}
                    value={form.fullName}
                    onChange={(e) => handleChange("fullName", e.target.value)}
                    error={!!errors.fullName}
                    sx={inputSx}
                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <User size={18} />
                                </InputAdornment>
                            ),
                        },
                    }}
                />

                <Box sx={{ display: "flex", flexDirection: "column" }}>
                    <TextField
                        placeholder={t("form.phone")}
                        value={form.phoneNumber}
                        onChange={(e) => handleChange("phoneNumber", e.target.value)}
                        error={!!errors.phoneNumber}
                        sx={inputSx}
                        helperText={checkingPhone ? t("form.checking") : ""}
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Phone size={18} />
                                    </InputAdornment>
                                ),
                                endAdornment: (
                                    <InputAdornment position="end">
                                        {isPhoneVerified ? (
                                            <CheckCircle2 size={20} color="#22C55E" />
                                        ) : (
                                            <Box
                                                sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                                            >
                                                <IconButton
                                                    onClick={handleSendSms}
                                                    disabled={sendingSms || !form.phoneNumber}
                                                    size="small"
                                                    sx={{ color: "#16A34A" }}
                                                >
                                                    {sendingSms ? (
                                                        <CircularProgress size={18} color="inherit" />
                                                    ) : (
                                                        <SendHorizontal size={18} />
                                                    )}
                                                </IconButton>
                                                <Typography
                                                    sx={{ fontSize: "11px", color: "text.secondary" }}
                                                >
                                                    {t("form.smsSend")}
                                                </Typography>
                                            </Box>
                                        )}
                                    </InputAdornment>
                                ),
                            },
                        }}
                    />

                    {isSmsSent && (
                        <Box sx={{ mt: 1.5 }}>
                            <TextField
                                fullWidth
                                placeholder={t("form.smsEnterCode")}
                                value={smsCode}
                                onChange={(e) => setSmsCode(e.target.value)}
                                sx={inputSx}
                                slotProps={{
                                    input: {
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <KeyRound size={18} />
                                            </InputAdornment>
                                        ),
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={handleVerifySms}
                                                    disabled={verifyingSms || !smsCode}
                                                    size="small"
                                                    sx={{ color: "#16A34A" }}
                                                >
                                                    {verifyingSms ? (
                                                        <CircularProgress size={18} color="inherit" />
                                                    ) : (
                                                        <SendHorizontal size={18} />
                                                    )}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    },
                                }}
                            />
                            <Typography
                                sx={{ fontSize: "12px", color: "text.secondary", mt: 0.5 }}
                            >
                                {t("form.smsTimeLeft")}: <b>{formatTimer(timer)}</b>
                            </Typography>
                        </Box>
                    )}

                    {smsMessage && (
                        <FormHelperText
                            sx={{
                                color: smsMessage.type === "success" ? "#16A34A" : "error.main",
                                fontSize: "12px",
                                mt: 0.5,
                            }}
                        >
                            {smsMessage.text}
                        </FormHelperText>
                    )}
                </Box>

                <TextField
                    placeholder={t("form.address")}
                    value={form.address}
                    onChange={(e) => handleChange("address", e.target.value)}
                    error={!!errors.address}
                    sx={inputSx}
                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <MapPin size={18} />
                                </InputAdornment>
                            ),
                        },
                    }}
                />

                <TextField
                    placeholder={t("form.tenantName")}
                    value={form.tenantName}
                    onChange={(e) => handleChange("tenantName", e.target.value)}
                    error={!!errors.tenantName}
                    sx={inputSx}
                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Building2 size={18} />
                                </InputAdornment>
                            ),
                        },
                    }}
                />

                <TextField
                    select
                    placeholder="Country"
                    value={form.countryId}
                    onChange={(e) => handleChange("countryId", e.target.value)}
                    error={!!errors.countryId}
                    sx={inputSx}
                >
                    {countries.map((country) => (
                        <MenuItem key={country.id} value={String(country.id)}>
                            {country.name} ({country.phonePrefix})
                        </MenuItem>
                    ))}
                </TextField>

                <TextField
                    placeholder="@username"
                    value={form.telegramNick}
                    onChange={(e) => handleChange("telegramNick", e.target.value)}
                    sx={inputSx}
                />
                <TextField
                    placeholder={t("form.inn")}
                    value={form.inn}
                    onChange={(e) => handleChange("inn", e.target.value)}
                    sx={inputSx}
                />
                <TextField
                    placeholder={t("form.bankAccount")}
                    value={form.bankAccount}
                    onChange={(e) => handleChange("bankAccount", e.target.value)}
                    sx={inputSx}
                />
                <TextField
                    placeholder={t("form.mfo")}
                    value={form.mfo}
                    onChange={(e) => handleChange("mfo", e.target.value)}
                    sx={inputSx}
                />

                <TextField
                    multiline
                    rows={1}
                    placeholder={t("form.receiptHeader")}
                    value={form.receiptHeader}
                    onChange={(e) => handleChange("receiptHeader", e.target.value)}
                    sx={inputSx}
                />
                <TextField
                    fullWidth
                    multiline
                    rows={2}
                    placeholder={t("form.receiptFooter")}
                    value={form.receiptFooter}
                    onChange={(e) => handleChange("receiptFooter", e.target.value)}
                    sx={{
                        ...inputSx,
                        gridColumn: "1 / -1",
                    }}
                />

                <Box sx={{ gridColumn: "1 / -1" }}>
                    <TextField
                        fullWidth
                        multiline
                        rows={3}
                        placeholder={t("form.note")}
                        value={form.description}
                        onChange={(e) => handleChange("description", e.target.value)}
                        sx={inputSx}
                    />
                </Box>

                <Box sx={{ gridColumn: "1 / -1" }}>
                    <Button
                        fullWidth
                        disabled={loading || !isPhoneVerified}
                        onClick={handleSubmit}
                        sx={{
                            height: 48,
                            background: "#16A34A",
                            color: "#fff",
                            fontWeight: 600,
                            "&.Mui-disabled": {
                                background: "#9CA3AF",
                                color: "#FFFFFF",
                            },
                        }}
                    >
                        {loading ? t("form.loading") : t("common.next")}
                    </Button>

                    {!isPhoneVerified && (
                        <Typography
                            sx={{
                                fontSize: "12px",
                                color: "text.secondary",
                                mt: 1,
                                textAlign: "center",
                            }}
                        >
                            {t("form.smsVerifyNotice")}
                        </Typography>
                    )}
                </Box>
            </Box>
        </Box>
    );
};

export default FormStep;