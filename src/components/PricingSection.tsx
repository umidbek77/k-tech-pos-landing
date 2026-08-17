import {useLanguage} from "@/contexts/LanguageContext";
import {motion} from "framer-motion";
import {Box, Button, Chip, CircularProgress, Tooltip, Typography, useTheme} from "@mui/material";
import {Check, Sparkles, Star, Zap} from "lucide-react";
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
    isFree?: boolean;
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
                <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}>
                    <Box sx={{ textAlign: "center", mb: 5 }}>
                        <Typography
                            sx={{
                                fontSize: { xs: 28, md: 36 },
                                fontWeight: 700,
                            }}
                        >
                            {t("pricing.title")}
                        </Typography>

                        <Typography sx={{ fontSize: 16, color: "text.secondary" }}>
                            {t("pricing.note")}
                        </Typography>
                    </Box>
                </motion.div>

                {loading ? (
                    <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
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
                            const isFree = Boolean(plan.isFree);
                            const hasPromo = isFree && plan.promotionalPrice != null && plan.promotionalPrice > 0;
                            const aiDesc = getAiDescription(plan);

                            const features = [
                                `${plan.maxPos} ${t("pricing.pos")}`,
                                `${plan.maxUsers} ${t("pricing.users")}`,
                                plan.maxWarehouses ? `${plan.maxWarehouses} ${t("pricing.warehouses")}` : null,
                                plan.graceDays ? `${plan.graceDays} ${t("pricing.graceDays")}` : null,
                            ].filter(Boolean) as string[];

                            return (
                                <motion.div
                                    key={plan.id}
                                    initial={{ opacity: 0, y: 40 }}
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
                                            border: "2px solid #22C55E",
                                            p: { xs: 3, sm: 3.5 },
                                            display: "flex",
                                            flexDirection: "column",
                                            justifyContent: "space-between",
                                            width: "100%",
                                            transition: "all 0.3s ease",
                                            background: isDark ? "#111827" : "#FFFFFF",
                                            boxShadow: isDark
                                                ? "0 10px 30px rgba(0,0,0,0.4)"
                                                : "0 8px 24px rgba(0,0,0,0.06)",
                                            "&:hover": {
                                                boxShadow: isDark
                                                    ? "0 20px 45px rgba(0,0,0,0.6)"
                                                    : "0 16px 36px rgba(34,197,94,0.12)",
                                            },
                                        }}
                                    >
                                        {i === 1 && (
                                            <Box
                                                sx={{
                                                    position: "absolute",
                                                    top: -14,
                                                    left: "50%",
                                                    transform: "translateX(-50%)",
                                                    background: "#22C55E",
                                                    color: "#fff",
                                                    px: 2,
                                                    py: 0.4,
                                                    borderRadius: "999px",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: 0.5,
                                                    fontSize: 13,
                                                    fontWeight: 700,
                                                    boxShadow: "0 4px 12px rgba(34,197,94,0.4)",
                                                }}
                                            >
                                                <Star size={15} fill="#fff" />
                                                {t("pricing.popular")}
                                            </Box>
                                        )}

                                        <Box>
                                            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5 }}>
                                                <Box
                                                    sx={{
                                                        width: 44,
                                                        height: 44,
                                                        borderRadius: "12px",
                                                        bgcolor: "rgba(34, 197, 94, 0.1)",
                                                        display: "flex",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                    }}
                                                >
                                                    <Zap size={24} color="#22C55E" />
                                                </Box>

                                                <Box sx={{ display: "flex", gap: 0.8 }}>
                                                    {plan.isAi && (
                                                        <Chip
                                                            icon={<Sparkles size={13} color="#8B5CF6" />}
                                                            label="AI"
                                                            size="small"
                                                            sx={{
                                                                fontWeight: 700,
                                                                fontSize: 11,
                                                                bgcolor: "rgba(139, 92, 246, 0.12)",
                                                                color: "#8B5CF6",
                                                                borderRadius: "6px",
                                                            }}
                                                        />
                                                    )}
                                                    {isFree && (
                                                        <Chip
                                                            label={t("pricing.free")}
                                                            size="small"
                                                            sx={{
                                                                fontWeight: 700,
                                                                fontSize: 11,
                                                                bgcolor: "rgba(34, 197, 94, 0.12)",
                                                                color: "#16A34A",
                                                                borderRadius: "6px",
                                                            }}
                                                        />
                                                    )}
                                                </Box>
                                            </Box>

                                            <Typography sx={{ fontSize: 24, fontWeight: 700, lineHeight: 1.2 }}>
                                                {plan.name}
                                            </Typography>

                                            <Typography sx={{ fontSize: 14, color: "text.secondary", mt: 0.5, mb: 1.5 }}>
                                                {plan.durationMonths} {t("pricing.forMonths")}
                                            </Typography>

                                            <Box sx={{ display: "flex", alignItems: "baseline", gap: 1.2, mb: 2, minHeight: 38 }}>
                                                {isFree && !hasPromo ? (
                                                    <>
                                                        <Typography sx={{ fontSize: 28, fontWeight: 800, color: "#16A34A", lineHeight: 1 }}>
                                                            {t("pricing.free")}
                                                        </Typography>
                                                        {plan.price > 0 && (
                                                            <Typography
                                                                sx={{
                                                                    fontSize: 17,
                                                                    color: "text.disabled",
                                                                    textDecoration: "line-through",
                                                                    fontWeight: 600,
                                                                }}
                                                            >
                                                                {plan.price.toLocaleString()} {t("pricing.currency")}
                                                            </Typography>
                                                        )}
                                                    </>
                                                ) : hasPromo ? (
                                                    <>
                                                        <Typography sx={{ fontSize: 28, fontWeight: 800, color: "#16A34A", lineHeight: 1 }}>
                                                            {plan.promotionalPrice?.toLocaleString()} {t("pricing.currency")}
                                                        </Typography>
                                                        <Typography
                                                            sx={{
                                                                fontSize: 17,
                                                                color: "text.disabled",
                                                                textDecoration: "line-through",
                                                                fontWeight: 600,
                                                            }}
                                                        >
                                                            {plan.price.toLocaleString()} {t("pricing.currency")}
                                                        </Typography>
                                                    </>
                                                ) : (
                                                    <Typography sx={{ fontSize: 28, fontWeight: 800, color: "#16A34A", lineHeight: 1 }}>
                                                        {plan.price.toLocaleString()} {t("pricing.currency")}
                                                    </Typography>
                                                )}
                                            </Box>

                                            {plan.isAi && aiDesc && (
                                                <Tooltip
                                                    title={aiDesc}
                                                    arrow
                                                    placement="top"
                                                    slotProps={{
                                                        tooltip: {
                                                            sx: {
                                                                bgcolor: "#1e1b4b",
                                                                color: "#fff",
                                                                fontSize: "12.5px",
                                                                p: 1.2,
                                                                borderRadius: "8px",
                                                                boxShadow: "0 4px 20px rgba(0,0,0,0.25)",
                                                            },
                                                        },
                                                        arrow: {
                                                            sx: { color: "#1e1b4b" },
                                                        },
                                                    }}
                                                >
                                                    <Box
                                                        sx={{
                                                            p: 1.2,
                                                            mb: 2,
                                                            borderRadius: "10px",
                                                            bgcolor: "rgba(139, 92, 246, 0.08)",
                                                            border: "1px dashed rgba(139, 92, 246, 0.35)",
                                                            display: "flex",
                                                            alignItems: "flex-start",
                                                            gap: 1,
                                                            cursor: "pointer",
                                                        }}
                                                    >
                                                        <Sparkles size={16} color="#8B5CF6" style={{ flexShrink: 0, marginTop: 2 }} />
                                                        <Typography
                                                            sx={{
                                                                fontSize: 12.5,
                                                                color: "#7C3AED",
                                                                fontWeight: 600,
                                                                lineHeight: 1.35,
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

                                            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.2, mb: 2 }}>
                                                {features.map((f, fi) => (
                                                    <Box
                                                        key={fi}
                                                        sx={{
                                                            display: "flex",
                                                            alignItems: "center",
                                                            gap: 1.2,
                                                        }}
                                                    >
                                                        <Check size={16} color="#22C55E" style={{ flexShrink: 0 }} />
                                                        <Typography sx={{ fontSize: 14, color: "text.primary", fontWeight: 500 }}>
                                                            {f}
                                                        </Typography>
                                                    </Box>
                                                ))}

                                                {plan.description && (
                                                    <Tooltip
                                                        title={plan.description}
                                                        arrow
                                                        placement="top"
                                                        slotProps={{
                                                            tooltip: {
                                                                sx: {
                                                                    bgcolor: "#111827",
                                                                    color: "#fff",
                                                                    fontSize: "12.5px",
                                                                    p: 1.2,
                                                                    borderRadius: "8px",
                                                                    boxShadow: "0 4px 20px rgba(0,0,0,0.25)",
                                                                },
                                                            },
                                                            arrow: {
                                                                sx: { color: "#111827" },
                                                            },
                                                        }}
                                                    >
                                                        <Box
                                                            sx={{
                                                                display: "flex",
                                                                alignItems: "flex-start",
                                                                gap: 1.2,
                                                                cursor: "pointer",
                                                            }}
                                                        >
                                                            <Check size={16} color="#22C55E" style={{ flexShrink: 0, marginTop: 3 }} />
                                                            <Typography
                                                                sx={{
                                                                    fontSize: 13.5,
                                                                    color: "text.secondary",
                                                                    display: "-webkit-box",
                                                                    WebkitLineClamp: 2,
                                                                    WebkitBoxOrient: "vertical",
                                                                    overflow: "hidden",
                                                                }}
                                                            >
                                                                {plan.description}
                                                            </Typography>
                                                        </Box>
                                                    </Tooltip>
                                                )}
                                            </Box>
                                        </Box>

                                        <Button
                                            fullWidth
                                            sx={{
                                                mt: 2,
                                                background: "#16A34A",
                                                color: "#fff",
                                                textTransform: "none",
                                                fontWeight: 700,
                                                fontSize: 15,
                                                py: 1.2,
                                                borderRadius: "12px",
                                                boxShadow: "0 4px 14px rgba(22, 163, 74, 0.3)",
                                                "&:hover": {
                                                    background: "#15803D",
                                                },
                                            }}
                                            onClick={() => navigate(`/activate?planId=${plan.id}`)}
                                        >
                                            {t("nav.demo")}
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