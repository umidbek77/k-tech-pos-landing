import {useEffect, useState} from "react";
import {apiRequest, ApiErrorBody, extractApiError, toApiLang} from "@/lib/api";
import {Box, Button, CircularProgress, FormHelperText, TextField, Typography} from "@mui/material";
import {ArrowLeft, Building2, MapPin, Phone, User} from "lucide-react";
import {useLanguage} from "@/contexts/LanguageContext";
import {generateSignature} from "@/lib/signature.ts";
import {z} from "zod";

interface ContractApplication {
    tenantId?: number;
    invoiceId?: number;
    fullName?: string;
    telegramNick?: string;
    tenantName?: string;
    address?: string;
}

interface FormStepProps {
    initialPhone: string;
    initialCountryId: string;
    onNext: (
        tenantId: number,
        existingInvoiceId?: number,
        contractData?: { fullName: string; telegramNick?: string }
    ) => void;
    onBack?: () => void;
}

const FormStep = ({ initialPhone, initialCountryId, onNext, onBack }: FormStepProps) => {
    const { t, lang } = useLanguage();

    const [form, setForm] = useState({
        fullName: "",
        phoneNumber: initialPhone,
        address: "",
        tenantName: "",
        countryId: initialCountryId,
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(false);
    const [initialChecking, setInitialChecking] = useState(false);
    const [apiError, setApiError] = useState<string | null>(null);

    const mapLang = () => toApiLang(lang);

    const schema = z.object({
        fullName: z.string().min(2),
        phoneNumber: z.string().regex(/^\+\d{9,15}$/),
        address: z.string().min(2),
        tenantName: z.string().min(2),
        countryId: z.string().min(1),
    });

    const checkPendingPhone = async (phone: string) => {
        try {
            const res = await apiRequest<ContractApplication>(
                "/contract-applications/check-pending-by-phone",
                { lang: mapLang(), query: { phoneNumber: phone } }
            );
            return res.ok ? res.data : null;
        } catch (error) {
            console.error("Check pending phone error:", error);
            return null;
        }
    };

    const findExistingContractApplication = async (phone: string) => {
        try {
            const res = await apiRequest<{ content?: ContractApplication[] } | ContractApplication[]>(
                "/contract-applications",
                { lang: mapLang(), query: { phoneNumber: phone, page: 0, size: 1 } }
            );
            if (!res.ok || !res.data) return null;
            const list = Array.isArray(res.data) ? res.data : res.data.content ?? [];
            return list.length > 0 ? list[0] : null;
        } catch (error) {
            console.error("Find existing application error:", error);
            return null;
        }
    };

    useEffect(() => {
        setForm((p) => ({
            ...p,
            phoneNumber: initialPhone || p.phoneNumber,
            countryId: initialCountryId || p.countryId,
        }));

        const checkAndAutofill = async () => {
            if (!initialPhone || initialPhone.length < 9) return;

            setInitialChecking(true);

            const pendingCheck = await checkPendingPhone(initialPhone);
            if (pendingCheck?.tenantId) {
                onNext(pendingCheck.tenantId, pendingCheck.invoiceId, {
                    fullName: pendingCheck.fullName || "",
                    telegramNick: pendingCheck.telegramNick || "",
                });
                setInitialChecking(false);
                return;
            }

            const existingApp = await findExistingContractApplication(initialPhone);
            if (existingApp?.tenantId) {
                setForm((prev) => ({
                    ...prev,
                    fullName: existingApp.fullName || prev.fullName,
                    tenantName: existingApp.tenantName || prev.tenantName,
                    address: existingApp.address || prev.address,
                }));

                onNext(existingApp.tenantId, undefined, {
                    fullName: existingApp.fullName || "",
                    telegramNick: existingApp.telegramNick || "",
                });
            }

            setInitialChecking(false);
        };

        checkAndAutofill();
    }, [initialPhone, initialCountryId]);

    const handleSubmit = async () => {
        setApiError(null);
        const result = schema.safeParse({
            ...form,
            fullName: form.fullName.trim(),
            address: form.address.trim(),
            tenantName: form.tenantName.trim(),
        });

        if (!result.success) {
            setApiError(t("form.fieldsInvalid"));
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
            const check = await checkPendingPhone(form.phoneNumber);
            if (check?.tenantId) {
                onNext(check.tenantId, check.invoiceId, {
                    fullName: form.fullName,
                    telegramNick: "",
                });
                return;
            }

            const existingApp = await findExistingContractApplication(form.phoneNumber);
            if (existingApp?.tenantId) {
                onNext(existingApp.tenantId, undefined, {
                    fullName: existingApp.fullName || form.fullName,
                    telegramNick: "",
                });
                return;
            }

            const timestamp = Date.now();
            const signature = await generateSignature(`${form.fullName}|${form.phoneNumber}`, timestamp);

            const res = await apiRequest<ApiErrorBody & { tenantId?: number }>(
                `/contract-applications/contract-with-tenant?timestamp=${timestamp}&signature=${encodeURIComponent(signature)}`,
                {
                    method: "POST",
                    lang: mapLang(),
                    body: {
                        fullName: form.fullName.trim(),
                        phoneNumber: form.phoneNumber,
                        address: form.address.trim(),
                        tenantName: form.tenantName.trim(),
                        countryId: Number(form.countryId),
                    },
                }
            );

            if (!res.ok || !res.data?.tenantId) {
                setApiError(extractApiError(res.data, t("invoice.error")));
                return;
            }

            onNext(res.data.tenantId, undefined, {
                fullName: form.fullName,
                telegramNick: "",
            });
        } catch {
            setApiError(t("invoice.error"));
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (key: string, value: string) => {
        setForm((p) => ({ ...p, [key]: value }));
        if (apiError) setApiError(null);
    };

    const inputSx = {
        "& .MuiOutlinedInput-root": {
            borderRadius: "10px",
            "& fieldset": { borderColor: "divider" },
            "&:hover fieldset": { borderColor: "#22C55E" },
            "&.Mui-focused fieldset": { borderColor: "#22C55E" },
        },
    };

    if (initialChecking) {
        return (
            <Box
                sx={{
                    p: 6,
                    borderRadius: 3,
                    border: "1px solid",
                    borderColor: "divider",
                    background: "background.paper",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 2,
                }}
            >
                <CircularProgress size={36} sx={{ color: "#16A34A" }} />
                <Typography sx={{ fontSize: 16, fontWeight: 500, color: "text.secondary" }}>
                    {t("form.checking") || "Ma'lumotlar tekshirilmoqda..."}
                </Typography>
            </Box>
        );
    }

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
                            startAdornment: <User size={18} style={{ marginRight: 8 }} />,
                        },
                    }}
                />

                <TextField
                    placeholder={t("form.phone")}
                    value={form.phoneNumber}
                    disabled
                    sx={inputSx}
                    slotProps={{
                        input: {
                            startAdornment: <Phone size={18} style={{ marginRight: 8 }} />,
                        },
                    }}
                />

                <TextField
                    placeholder={t("form.address")}
                    value={form.address}
                    onChange={(e) => handleChange("address", e.target.value)}
                    error={!!errors.address}
                    sx={inputSx}
                    slotProps={{
                        input: {
                            startAdornment: <MapPin size={18} style={{ marginRight: 8 }} />,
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
                            startAdornment: <Building2 size={18} style={{ marginRight: 8 }} />,
                        },
                    }}
                />

                {apiError && (
                    <Box sx={{ gridColumn: "1 / -1" }}>
                        <FormHelperText
                            error
                            sx={{
                                fontSize: "14px",
                                textAlign: "center",
                                fontWeight: 500,
                            }}
                        >
                            {apiError}
                        </FormHelperText>
                    </Box>
                )}

                <Box sx={{ gridColumn: "1 / -1", mt: 1, display: "flex", gap: 2 }}>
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
                        disabled={loading}
                        onClick={handleSubmit}
                        sx={{
                            height: 48,
                            background: "#16A34A",
                            color: "#fff",
                            fontWeight: 600,
                            borderRadius: "10px",
                            textTransform: "none",
                            "&:hover": { background: "#15803D" },
                            "&.Mui-disabled": {
                                background: "#9CA3AF",
                                color: "#FFFFFF",
                            },
                        }}
                    >
                        {loading ? (
                            <CircularProgress size={22} color="inherit" />
                        ) : (
                            t("common.next")
                        )}
                    </Button>
                </Box>
            </Box>
        </Box>
    );
};

export default FormStep;