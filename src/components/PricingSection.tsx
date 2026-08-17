import {useLanguage} from "@/contexts/LanguageContext";
import {motion} from "framer-motion";
import {Box, Button, CircularProgress, Divider, Tooltip, Typography, useTheme} from "@mui/material";
import {Check, Gift, Sparkles} from "lucide-react";
import {useNavigate} from "react-router-dom";
import {useEffect, useState} from "react";

interface Plan {
    id: number;
    name: string;
    price: number;
    durationMonths: number;
    maxPos: number;
    maxUsers: number;
    maxWarehouses?: number;
    graceDays?: number;
    description?: string;
    active: boolean;
    promotionalPrice?: number;
    isAi?: boolean;
    aiDescriptionUzLatn?: string;
    aiDescriptionUzCyrl?: string;
    aiDescriptionRu?: string;
}

const PricingSection = () => {
    const langContext = useLanguage() as any;
    const { t } = langContext;
    const currentLang = (langContext.language || langContext.lang || langContext.currentLanguage || 'uz').toLowerCase();
    const navigate = useNavigate();
    const theme = useTheme();

    const isDark = theme.palette.mode === "dark";

    const [apiPlans, setApiPlans] = useState<Plan[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPlans = async () => {
            try {
                const res = await fetch("https://api.pos.k-tech.uz/api/v1/plans");
                const data = await res.json();

                const activePlans = (data.content || data || []).filter(
                    (p: Plan) => p.active
                );

                setApiPlans(activePlans);
            } catch (e) {
                console.error("Plans fetch error:", e);
            } finally {
                setLoading(false);
            }
        };

        fetchPlans();
    }, []);

    const getAiDescription = (plan: Plan) => {
        if (currentLang.includes('cyrl')) return plan.aiDescriptionUzCyrl || plan.aiDescriptionUzLatn;
        if (currentLang.includes('ru')) return plan.aiDescriptionRu || plan.aiDescriptionUzLatn;
        return plan.aiDescriptionUzLatn || plan.aiDescriptionRu || plan.aiDescriptionUzCyrl;
    };

    return (
        <Box
            id="pricing"
            sx={{
                py: 4,
                background: isDark ? "#0B1220" : "rgba(0,0,0,0.03)",
            }}
        >
            <Box sx={{ maxWidth: 1280, mx: "auto", px: { xs: 2, sm: 3 } }}>
                <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }}>
                    <Box sx={{ textAlign: "center", mb: 1 }}>
                        <Typography
                            sx={{
                                color: "#16A34A",
                                fontWeight: 800,
                                fontSize: 20,
                                letterSpacing: "1.5px",
                                textTransform: "uppercase",
                            }}
                        >
                            {t("pricing.badge")}
                        </Typography>

                        <Typography
                            sx={{
                                fontSize: { xs: 28, md: 38 },
                                fontWeight: 800,
                                color: isDark ? "#FFFFFF" : "#0F172A",
                                lineHeight: 1.15,
                                mb: 0.8,
                                letterSpacing: "-0.5px",
                            }}
                        >
                            {t("pricing.title")}
                        </Typography>

                        <Typography
                            sx={{
                                fontSize: { xs: 15, md: 17 },
                                color: "text.secondary",
                                maxWidth: 650,
                                mx: "auto",
                                lineHeight: 1.4,
                            }}
                        >
                            {t("pricing.note")}
                        </Typography>
                    </Box>

                    <Box
                        sx={{
                            display: "flex",
                            flexWrap: "wrap",
                            justifyContent: "center",
                            alignItems: "center",
                            gap: { xs: 2, sm: 3.5, md: 5 },
                            mb: 3.5,
                            mt: 2.5,
                        }}
                    >
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
                            <Box
                                sx={{
                                    width: 22,
                                    height: 22,
                                    borderRadius: "50%",
                                    border: "2px solid #16A34A",
                                    bgcolor: "rgba(22, 163, 74, 0.08)",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    flexShrink: 0,
                                }}
                            >
                                <Check size={13} color="#16A34A" strokeWidth={3.5} />
                            </Box>
                            <Typography sx={{ fontSize: { xs: 14, md: 15.5 }, fontWeight: 600, color: isDark ? "#E2E8F0" : "#1E293B" }}>
                                {t("pricing.benefit1")}
                            </Typography>
                        </Box>

                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
                            <Box
                                sx={{
                                    width: 22,
                                    height: 22,
                                    borderRadius: "50%",
                                    border: "2px solid #16A34A",
                                    bgcolor: "rgba(22, 163, 74, 0.08)",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    flexShrink: 0,
                                }}
                            >
                                <Check size={13} color="#16A34A" strokeWidth={3.5} />
                            </Box>
                            <Typography sx={{ fontSize: { xs: 14, md: 15.5 }, fontWeight: 600, color: isDark ? "#E2E8F0" : "#1E293B" }}>
                                {t("pricing.benefit2")}
                            </Typography>
                        </Box>

                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
                            <Box
                                sx={{
                                    width: 22,
                                    height: 22,
                                    borderRadius: "50%",
                                    border: "2px solid #16A34A",
                                    bgcolor: "rgba(22, 163, 74, 0.08)",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    flexShrink: 0,
                                }}
                            >
                                <Check size={13} color="#16A34A" strokeWidth={3.5} />
                            </Box>
                            <Typography sx={{ fontSize: { xs: 14, md: 15.5 }, fontWeight: 600, color: isDark ? "#E2E8F0" : "#1E293B" }}>
                                {t("pricing.benefit3")}
                            </Typography>
                        </Box>
                    </Box>
                </motion.div>

                {loading ? (
                    <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
                        <CircularProgress sx={{ color: "#16A34A" }} />
                    </Box>
                ) : (
                    <Box
                        sx={{
                            display: "flex",
                            flexWrap: "wrap",
                            justifyContent: "center",
                            gap: 3.5,
                        }}
                    >
                        {apiPlans.map((plan, i) => {
                            const isFeatured = i === 1;
                            const hasPromo =
                                plan.promotionalPrice !== undefined &&
                                plan.promotionalPrice !== null &&
                                plan.promotionalPrice !== plan.price;

                            const aiDesc = getAiDescription(plan);

                            const features = [
                                plan.maxPos ? `${plan.maxPos} ${t("pricing.pos")}` : null,
                                plan.maxUsers ? `${plan.maxUsers} ${t("pricing.users")}` : null,
                                plan.maxWarehouses ? `${plan.maxWarehouses} ${t("pricing.warehouses")}` : null,
                                plan.graceDays ? `${plan.graceDays} ${t("pricing.graceDays")}` : null,
                            ].filter(Boolean) as string[];

                            return (
                                <motion.div
                                    key={plan.id}
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.12 }}
                                    whileHover={{ y: -6 }}
                                    style={{
                                        display: "flex",
                                        width: "100%",
                                        maxWidth: apiPlans.length <= 2 ? "420px" : "380px",
                                    }}
                                >
                                    <Box
                                        sx={{
                                            position: "relative",
                                            borderRadius: "20px",
                                            bgcolor: isDark ? "#111827" : "#FFFFFF",
                                            border: isFeatured ? "2px solid #16A34A" : isDark ? "1px solid #374151" : "1px solid #E5E7EB",
                                            p: { xs: 3.5, md: 4 },
                                            display: "flex",
                                            flexDirection: "column",
                                            justifyContent: "space-between",
                                            width: "100%",
                                            boxShadow: isFeatured
                                                ? "0 12px 36px rgba(22, 163, 74, 0.16)"
                                                : isDark
                                                    ? "0 10px 30px rgba(0,0,0,0.4)"
                                                    : "0 8px 24px rgba(0,0,0,0.06)",
                                            transition: "all 0.3s ease",
                                            "&:hover": {
                                                boxShadow: isFeatured
                                                    ? "0 20px 48px rgba(22, 163, 74, 0.22)"
                                                    : isDark
                                                        ? "0 20px 45px rgba(0,0,0,0.6)"
                                                        : "0 16px 36px rgba(34,197,94,0.12)",
                                            },
                                        }}
                                    >
                                        {isFeatured && (
                                            <Box
                                                sx={{
                                                    position: "absolute",
                                                    top: -14,
                                                    left: "50%",
                                                    transform: "translateX(-50%)",
                                                    bgcolor: "#16A34A",
                                                    color: "#FFFFFF",
                                                    px: 2.2,
                                                    py: 0.4,
                                                    borderRadius: "999px",
                                                    fontSize: 11,
                                                    fontWeight: 800,
                                                    letterSpacing: "0.5px",
                                                    textTransform: "uppercase",
                                                    boxShadow: "0 4px 12px rgba(22,163,74,0.4)",
                                                }}
                                            >
                                                {t("pricing.popular")}
                                            </Box>
                                        )}

                                        <Box>
                                            <Typography
                                                sx={{
                                                    color: "#16A34A",
                                                    fontWeight: 800,
                                                    fontSize: 16,
                                                    textTransform: "uppercase",
                                                    letterSpacing: "0.5px",
                                                    mb: 0.8,
                                                }}
                                            >
                                                {plan.name}
                                            </Typography>

                                            <Tooltip title={plan.description || ""} arrow placement="top">
                                                <Typography
                                                    sx={{
                                                        fontSize: 13.5,
                                                        color: "text.secondary",
                                                        minHeight: 40,
                                                        display: "-webkit-box",
                                                        WebkitLineClamp: 2,
                                                        WebkitBoxOrient: "vertical",
                                                        overflow: "hidden",
                                                        lineHeight: 1.4,
                                                        mb: 2,
                                                        cursor: "pointer",
                                                    }}
                                                >
                                                    {plan.description || t("pricing.defaultDesc")}
                                                </Typography>
                                            </Tooltip>

                                            <Box
                                                sx={{
                                                    display: "flex",
                                                    flexDirection: "column",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    mb: 1.5,
                                                }}
                                            >
                                                <Box sx={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 1 }}>
                                                    <Typography
                                                        sx={{
                                                            fontSize: 34,
                                                            fontWeight: 800,
                                                            color: isDark ? "#FFFFFF" : "#0F172A",
                                                            lineHeight: 1,
                                                            letterSpacing: "-0.5px",
                                                        }}
                                                    >
                                                        {Number(plan.price).toLocaleString("uz-UZ")}
                                                    </Typography>

                                                    <Typography sx={{ fontSize: 13.5, color: "text.secondary", fontWeight: 500 }}>
                                                        {t("pricing.perMonth")}
                                                    </Typography>
                                                </Box>

                                                {hasPromo && (
                                                    <Box
                                                        sx={{
                                                            display: "inline-flex",
                                                            alignItems: "center",
                                                            gap: 0.9,
                                                            px: 1.8,
                                                            py: 0.6,
                                                            mt: 1.2,
                                                            borderRadius: "999px",
                                                            background: isDark
                                                                ? "linear-gradient(135deg, rgba(22, 163, 74, 0.2) 0%, rgba(22, 163, 74, 0.08) 100%)"
                                                                : "linear-gradient(135deg, #ECFDF5 0%, #F0FDF4 100%)",
                                                            border: "1px solid",
                                                            borderColor: isDark ? "rgba(34, 197, 94, 0.35)" : "rgba(22, 163, 74, 0.22)",
                                                            boxShadow: "0 2px 8px rgba(22, 163, 74, 0.06)",
                                                        }}
                                                    >
                                                        <Gift size={15} color="#16A34A" style={{ flexShrink: 0 }} />
                                                        <Typography sx={{ fontSize: 12.5, color: isDark ? "#CBD5E1" : "#334155", fontWeight: 600 }}>
                                                            {t("pricing.promoLabel")}
                                                        </Typography>
                                                        <Typography sx={{ fontSize: 13.5, color: "#16A34A", fontWeight: 800 }}>
                                                            {Number(plan.promotionalPrice).toLocaleString("uz-UZ")} {t("pricing.currency")}
                                                        </Typography>
                                                    </Box>
                                                )}
                                            </Box>

                                            <Divider sx={{ my: 2, borderColor: isDark ? "#374151" : "#F3F4F6" }} />

                                            {plan.isAi && aiDesc && (
                                                <Tooltip title={aiDesc} arrow placement="top">
                                                    <Box
                                                        sx={{
                                                            p: 1.25,
                                                            mb: 2.5,
                                                            borderRadius: "10px",
                                                            bgcolor: "rgba(139, 92, 246, 0.08)",
                                                            border: "1px dashed rgba(139, 92, 246, 0.35)",
                                                            display: "flex",
                                                            alignItems: "center",
                                                            gap: 1,
                                                            cursor: "pointer",
                                                        }}
                                                    >
                                                        <Sparkles size={16} color="#8B5CF6" style={{ flexShrink: 0 }} />
                                                        <Typography
                                                            sx={{
                                                                fontSize: 12.5,
                                                                color: "#7C3AED",
                                                                fontWeight: 600,
                                                                display: "-webkit-box",
                                                                WebkitLineClamp: 2,
                                                                WebkitBoxOrient: "vertical",
                                                                overflow: "hidden",
                                                            }}
                                                        >
                                                            {aiDesc}
                                                        </Typography>
                                                    </Box>
                                                </Tooltip>
                                            )}

                                            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.4, mb: 4 }}>
                                                {features.map((f, fi) => (
                                                    <Box key={fi} sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
                                                        <Box
                                                            sx={{
                                                                width: 18,
                                                                height: 18,
                                                                borderRadius: "50%",
                                                                border: "1.5px solid #16A34A",
                                                                display: "flex",
                                                                alignItems: "center",
                                                                justifyContent: "center",
                                                                flexShrink: 0,
                                                            }}
                                                        >
                                                            <Check size={11} color="#16A34A" strokeWidth={3} />
                                                        </Box>
                                                        <Typography sx={{ fontSize: 14, color: isDark ? "#E5E7EB" : "#374151", fontWeight: 500 }}>
                                                            {f}
                                                        </Typography>
                                                    </Box>
                                                ))}
                                            </Box>
                                        </Box>

                                        <Button
                                            fullWidth
                                            variant={isFeatured ? "contained" : "outlined"}
                                            onClick={() => navigate(`/activate?planId=${plan.id}`)}
                                            sx={{
                                                height: 46,
                                                borderRadius: "10px",
                                                fontWeight: 700,
                                                fontSize: 15,
                                                textTransform: "none",
                                                boxShadow: "none",
                                                ...(isFeatured
                                                    ? {
                                                        bgcolor: "#16A34A",
                                                        color: "#FFFFFF",
                                                        "&:hover": {
                                                            bgcolor: "#15803D",
                                                            boxShadow: "0 4px 14px rgba(22, 163, 74, 0.3)",
                                                        },
                                                    }
                                                    : {
                                                        borderColor: "#16A34A",
                                                        color: "#16A34A",
                                                        "&:hover": {
                                                            borderColor: "#15803D",
                                                            bgcolor: "rgba(22, 163, 74, 0.08)",
                                                        },
                                                    }),
                                            }}
                                        >
                                            {t("pricing.startBtn")}
                                        </Button>
                                    </Box>
                                </motion.div>
                            );
                        })}
                    </Box>
                )}
            </Box>
        </Box>
    );
};

export default PricingSection;