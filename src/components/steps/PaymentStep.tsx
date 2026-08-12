import {useState} from "react";
import {Box, Button, CircularProgress, FormHelperText, Typography} from "@mui/material";
import {ArrowLeft} from "lucide-react";
import {useLanguage} from "@/contexts/LanguageContext";

const payments = [
    { id: "payme", name: "Payme", img: "/payme.png" },
    { id: "click", name: "Click", img: "/click.jpg" },
    { id: "xazna", name: "Xazna", img: "/xazna.png" },
];

interface PaymentStepProps {
    invoiceId?: number | null;
    onNext?: () => void;
    onBack?: () => void;
}

const PaymentStep = ({ invoiceId, onNext, onBack }: PaymentStepProps) => {
    const { t, lang } = useLanguage();
    const [selected, setSelected] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const mapLang = () => {
        switch (lang) {
            case "ru":
                return "RU";
            default:
                return "UZ_LATN";
        }
    };

    const handlePaymentSelect = async (paymentId: string) => {
        setSelected(paymentId);
        setError(null);

        if (paymentId === "payme") {
            if (!invoiceId) {
                setError(t("invoice.error") || "Invoice ID topilmadi!");
                return;
            }

            setLoading(true);

            try {
                localStorage.setItem("pending_activate_step", "5");

                const res = await fetch("https://api.pos.k-tech.uz/api/v1/payme/checkout", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        lang: mapLang(),
                    },
                    body: JSON.stringify({
                        invoiceId: Number(invoiceId),
                    }),
                });

                if (!res.ok) throw new Error();

                const data = await res.json();

                if (data?.url) {
                    window.location.href = data.url;
                } else {
                    throw new Error();
                }
            } catch {
                setError(t("invoice.error"));
            } finally {
                setLoading(false);
            }
        }
    };

    return (
        <Box
            sx={{
                borderRadius: 3,
                p: 4,
                border: "1px solid",
                borderColor: "divider",
                background: "background.paper",
                boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
            }}
        >
            <Typography sx={{ fontSize: 22, fontWeight: 600, mb: 1 }}>
                {t("payment.title")}
            </Typography>

            <Typography sx={{ fontSize: 16, mb: 3 }}>
                {t("payment.subtitle")}
            </Typography>

            {error && (
                <FormHelperText
                    error
                    sx={{ fontSize: "14px", mb: 2, textAlign: "center", fontWeight: 500 }}
                >
                    {error}
                </FormHelperText>
            )}

            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" },
                    gap: 2.5,
                }}
            >
                {payments.map((p) => {
                    const isSelected = selected === p.id;
                    const isLoadingThis = loading && isSelected;

                    return (
                        <Box
                            key={p.id}
                            onClick={() => !loading && handlePaymentSelect(p.id)}
                            sx={{
                                cursor: loading ? "not-allowed" : "pointer",
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: 2,
                                p: 3,
                                borderRadius: "12px",
                                border: "1.5px solid",
                                borderColor: isSelected ? "#22C55E" : "divider",
                                background: isSelected
                                    ? "rgba(34, 197, 94, 0.06)"
                                    : "background.default",
                                transition: "all 0.25s ease",
                                minHeight: 140,
                                opacity: loading && !isSelected ? 0.6 : 1,
                                "&:hover": {
                                    borderColor: "#22C55E",
                                    transform: loading ? "none" : "translateY(-4px)",
                                    boxShadow: loading ? "none" : "0 8px 24px rgba(34, 197, 94, 0.12)",
                                },
                            }}
                        >
                            <Box
                                sx={{
                                    width: 120,
                                    height: 52,
                                    borderRadius: "8px",
                                    background: "#fff",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    p: 1,
                                    boxShadow: "0 2px 8px rgba(0,0,0,0.10)",
                                    overflow: "hidden",
                                    position: "relative",
                                }}
                            >
                                {isLoadingThis ? (
                                    <CircularProgress size={24} sx={{ color: "#16A34A" }} />
                                ) : (
                                    <img
                                        src={p.img}
                                        alt={p.name}
                                        style={{
                                            maxHeight: 86,
                                            maxWidth: 100,
                                            objectFit: "contain",
                                            display: "block",
                                        }}
                                    />
                                )}
                            </Box>

                            <Typography sx={{ fontSize: 15, fontWeight: 600, letterSpacing: 0.2 }}>
                                {p.name}
                            </Typography>
                        </Box>
                    );
                })}
            </Box>

            <Box sx={{ mt: 4, display: "flex", gap: 2 }}>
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

                {onNext && (
                    <Button
                        fullWidth
                        onClick={onNext}
                        sx={{
                            height: 48,
                            background: "#16A34A",
                            color: "#fff",
                            fontWeight: 600,
                            fontSize: 16,
                            borderRadius: "10px",
                            textTransform: "none",
                            "&:hover": {
                                background: "#15803D",
                            },
                        }}
                    >
                        {t("common.next")}
                    </Button>
                )}
            </Box>
        </Box>
    );
};

export default PaymentStep;