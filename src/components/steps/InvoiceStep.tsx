import {useEffect, useState} from "react";
import {Box, Button, Chip, CircularProgress, Typography} from "@mui/material";
import {ArrowLeft, CheckCircle2, Download, Eye, Share2} from "lucide-react";
import {useLanguage} from "@/contexts/LanguageContext";
import {generateSignature} from "@/lib/signature.ts";

interface InvoiceResult {
    id: number;
    planId: number;
    planName?: string;
    tenantId: number;
    amount?: number;
    pendingAmount: number;
    currency?: string;
    status?: string;
    paymentStatus: string;
    invoiceNumber: string;
    invoiceUrl?: string;
}

type PaymentStatus =
    | "PAID"
    | "UNPAID"
    | "CANCELLED"
    | "PENDING"
    | "SUCCESS";

const InvoiceStep = ({
                         tenantId,
                         planId,
                         pricingId,
                         invoiceId,
                         setInvoiceId,
                         onNext,
                         onBack,
                     }: {
    tenantId: number;
    planId: number;
    pricingId?: number;
    invoiceId?: number | null;
    setInvoiceId: (id: number) => void;
    onNext: (invoiceData?: InvoiceResult) => void;
    onBack?: () => void;
}) => {
    const { t, lang } = useLanguage();

    const [loading, setLoading] = useState(false);
    const [downloading, setDownloading] = useState(false);
    const [invoice, setInvoice] = useState<InvoiceResult | null>(null);
    const [error, setError] = useState("");

    const mapLang = () => {
        switch (lang) {
            case "ru":
                return "RU";
            default:
                return "UZ_LATN";
        }
    };

    const getStatusLabel = (status: string) => {
        const safeStatus = status as PaymentStatus;
        return t(`invoice.status.${safeStatus}`) || status;
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case "PAID":
            case "SUCCESS":
                return "#16A34A";
            case "PENDING":
            case "UNPAID":
                return "#F59E0B";
            case "CANCELLED":
                return "#EF4444";
            default:
                return "#6B7280";
        }
    };

    const getFileApiUrl = (objectName: string, download: boolean) => {
        const params = new URLSearchParams({
            objectName: objectName,
            download: String(download),
        });
        return `https://api.pos.k-tech.uz/api/v1/files/download?${params.toString()}`;
    };

    const handleViewInvoice = () => {
        if (!invoice?.invoiceUrl) return;
        const viewUrl = getFileApiUrl(invoice.invoiceUrl, false);
        window.open(viewUrl, "_blank", "noopener,noreferrer");
    };

    const handleDownloadInvoice = async () => {
        if (!invoice?.invoiceUrl) return;

        setDownloading(true);
        const downloadUrl = getFileApiUrl(invoice.invoiceUrl, true);

        try {
            const response = await fetch(downloadUrl, {
                headers: { lang: mapLang() },
            });

            if (!response.ok) throw new Error();

            const blob = await response.blob();
            const blobUrl = window.URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = blobUrl;
            link.download = `${invoice.invoiceNumber || "Invoice"}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(blobUrl);
        } catch {
            window.open(downloadUrl, "_blank");
        } finally {
            setDownloading(false);
        }
    };

    const handleShareTelegram = () => {
        if (!invoice?.invoiceUrl) return;
        const viewUrl = getFileApiUrl(invoice.invoiceUrl, false);
        const text = encodeURIComponent(
            `📄 Hisob-faktura (Invoice): ${invoice.invoiceNumber}\n💰 Summa: ${
                invoice.pendingAmount?.toLocaleString() || 0
            } UZS\n\nHisob-fakturani ko'rish uchun havola:`
        );
        const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(
            viewUrl
        )}&text=${text}`;

        window.open(shareUrl, "_blank", "noopener,noreferrer");
    };

    useEffect(() => {
        const loadExistingInvoice = async () => {
            if (!invoiceId) return;

            setLoading(true);

            try {
                const res = await fetch(
                    `https://api.pos.k-tech.uz/api/v1/invoices/${invoiceId}`,
                    {
                        headers: {
                            lang: mapLang(),
                        },
                    }
                );

                if (!res.ok) throw new Error();

                const data = await res.json();
                setInvoice(data);
            } catch {
                setError(t("invoice.error"));
            } finally {
                setLoading(false);
            }
        };

        loadExistingInvoice();
    }, [invoiceId]);

    const handleCreate = async () => {
        if (!planId || !tenantId || !pricingId) {
            setError(t("invoice.pricingMissing") || t("invoice.error"));
            return;
        }

        setLoading(true);
        setError("");

        try {
            const timestamp = Date.now();
            // TODO: backend signature tekshiruvi pricingId'ni ham talab qilsa,
            // bu qatorni `${tenantId}|${planId}|${pricingId}` ga o'zgartiring
            const dataToSign = `${tenantId}|${planId}`;
            const signature = await generateSignature(dataToSign, timestamp);

            const res = await fetch(
                `https://api.pos.k-tech.uz/api/v1/invoices/create-for-user?timestamp=${timestamp}&signature=${encodeURIComponent(
                    signature
                )}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        lang: mapLang(),
                    },
                    body: JSON.stringify({
                        planId,
                        pricingId,
                        tenantId,
                    }),
                }
            );

            if (!res.ok) throw new Error();

            const data = await res.json();

            const res2 = await fetch(
                `https://api.pos.k-tech.uz/api/v1/invoices/${data.id}`,
                {
                    headers: { lang: mapLang() },
                }
            );

            if (!res2.ok) throw new Error();

            const full = await res2.json();

            setInvoice(full);
            setInvoiceId(full.id);
        } catch (e) {
            setError(t("invoice.error"));
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box
            sx={{
                p: 4,
                borderRadius: 3,
                border: "1px solid",
                borderColor: "divider",
                background: "background.paper",
                boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
            }}
        >
            {!invoice ? (
                <>
                    <Typography sx={{ fontSize: 26, fontWeight: 700, mb: 1 }}>
                        {t("invoice.activateTitle")}
                    </Typography>

                    <Typography sx={{ fontSize: 15, mb: 2 }}>
                        {t("invoice.activateDesc")}
                    </Typography>

                    {error && (
                        <Typography sx={{ color: "error.main", mb: 2 }}>
                            {error}
                        </Typography>
                    )}

                    <Box sx={{ display: "flex", gap: 2 }}>
                        {onBack && (
                            <Button
                                variant="outlined"
                                onClick={onBack}
                                startIcon={<ArrowLeft size={18} />}
                                sx={{
                                    height: 50,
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
                            onClick={handleCreate}
                            disabled={loading || !!invoiceId || !pricingId}
                            sx={{
                                height: 50,
                                background: "#16A34A",
                                color: "#fff",
                                fontWeight: 600,
                                borderRadius: "10px",
                                textTransform: "none",
                                "&:hover": { background: "#15803D" },
                            }}
                        >
                            {loading ? (
                                <CircularProgress size={22} sx={{ color: "#fff" }} />
                            ) : (
                                t("invoice.activateBtn")
                            )}
                        </Button>
                    </Box>
                </>
            ) : (
                <Box>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                        <CheckCircle2 size={30} color="#22C55E" />
                        <Typography sx={{ fontSize: 24, fontWeight: 700 }}>
                            {t("invoice.created")}
                        </Typography>
                    </Box>

                    <Typography sx={{ mb: 3, fontSize: 15, color: "text.secondary" }}>
                        {t("invoice.createdDesc")}
                    </Typography>

                    <Box
                        sx={{
                            display: "grid",
                            gridTemplateColumns: { xs: "1fr", md: "repeat(3,1fr)" },
                            gap: 1.5,
                            mb: 3,
                        }}
                    >
                        <Box sx={cardStyle}>
                            <Typography sx={labelStyle}>
                                {t("invoice.invoiceNumber")}
                            </Typography>
                            <Typography sx={valueStyle}>
                                {invoice.invoiceNumber}
                            </Typography>
                        </Box>

                        <Box sx={cardStyle}>
                            <Typography sx={labelStyle}>
                                {t("invoice.status")}
                            </Typography>

                            <Chip
                                label={getStatusLabel(
                                    invoice.paymentStatus || invoice.status || ""
                                )}
                                sx={{
                                    background: `${getStatusColor(
                                        invoice.paymentStatus || invoice.status || ""
                                    )}22`,
                                    color: getStatusColor(
                                        invoice.paymentStatus || invoice.status || ""
                                    ),
                                    fontWeight: 600,
                                }}
                            />
                        </Box>

                        <Box sx={cardStyle}>
                            <Typography sx={labelStyle}>
                                {t("invoice.amount")}
                            </Typography>

                            <Typography sx={{ ...valueStyle, fontSize: 18, color: "#16A34A" }}>
                                {invoice.pendingAmount?.toLocaleString()}{" "}
                                {invoice.currency || "UZS"}
                            </Typography>
                        </Box>
                    </Box>

                    {invoice.invoiceUrl && (
                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" },
                                gap: 1.5,
                                mb: 3,
                            }}
                        >
                            <Button
                                variant="outlined"
                                onClick={handleViewInvoice}
                                startIcon={<Eye size={18} />}
                                sx={{
                                    height: 44,
                                    borderColor: "#16A34A",
                                    color: "#16A34A",
                                    fontWeight: 600,
                                    borderRadius: "10px",
                                    textTransform: "none",
                                    "&:hover": {
                                        borderColor: "#15803D",
                                        background: "rgba(22, 163, 74, 0.04)",
                                    },
                                }}
                            >
                                Ko'rish
                            </Button>

                            <Button
                                variant="outlined"
                                onClick={handleDownloadInvoice}
                                disabled={downloading}
                                startIcon={
                                    downloading ? (
                                        <CircularProgress size={18} color="inherit" />
                                    ) : (
                                        <Download size={18} />
                                    )
                                }
                                sx={{
                                    height: 44,
                                    borderColor: "#16A34A",
                                    color: "#16A34A",
                                    fontWeight: 600,
                                    borderRadius: "10px",
                                    textTransform: "none",
                                    "&:hover": {
                                        borderColor: "#15803D",
                                        background: "rgba(22, 163, 74, 0.04)",
                                    },
                                }}
                            >
                                Yuklab olish
                            </Button>

                            <Button
                                variant="outlined"
                                onClick={handleShareTelegram}
                                startIcon={<Share2 size={18} />}
                                sx={{
                                    height: 44,
                                    borderColor: "#0088cc",
                                    color: "#0088cc",
                                    fontWeight: 600,
                                    borderRadius: "10px",
                                    textTransform: "none",
                                    "&:hover": {
                                        borderColor: "#0077b5",
                                        background: "rgba(0, 136, 204, 0.04)",
                                    },
                                }}
                            >
                                Telegram
                            </Button>
                        </Box>
                    )}

                    <Box sx={{ display: "flex", gap: 2 }}>
                        {onBack && (
                            <Button
                                variant="outlined"
                                onClick={onBack}
                                startIcon={<ArrowLeft size={18} />}
                                sx={{
                                    height: 50,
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
                            onClick={() => onNext(invoice)}
                            sx={{
                                height: 50,
                                background: "#16A34A",
                                color: "#fff",
                                fontWeight: 600,
                                borderRadius: "10px",
                                textTransform: "none",
                                "&:hover": { background: "#15803D" },
                            }}
                        >
                            {t("common.next")}
                        </Button>
                    </Box>
                </Box>
            )}
        </Box>
    );
};

const cardStyle = {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 0.5,
    p: 2,
    borderRadius: "12px",
    border: "1px solid",
    borderColor: "divider",
    background: "background.default",
};

const labelStyle = {
    fontSize: 14,
    fontWeight: 500,
    color: "text.secondary",
};

const valueStyle = {
    fontSize: 16,
    fontWeight: 700,
};

export default InvoiceStep;