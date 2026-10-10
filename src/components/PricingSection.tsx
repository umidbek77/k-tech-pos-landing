import {useLanguage} from "@/contexts/LanguageContext";
import {motion} from "framer-motion";
import {Box, Button, CircularProgress, Divider, Tooltip, Typography, useTheme} from "@mui/material";
import {Check, CheckCircle2, ChevronDown, ChevronUp, Gift, Sparkles} from "lucide-react";
import {useNavigate} from "react-router-dom";
import {useEffect, useMemo, useState} from "react";

interface PlanPricing {
    id: number;
    durationMonths: number;
    price: number;
    promotionalPrice?: number;
    active: boolean;
    planId: number;
    freeTrial?: boolean;
}

interface PlanFuture {
    id: number;
    planFutureName: string;
    value?: string;
    sortOrder?: number;
    planId: number;
}

interface Plan {
    id: number;
    name: string;
    maxPos: number;
    maxUsers: number;
    maxWarehouses?: number;
    graceDays?: number;
    description?: string;
    active: boolean;
    isFree?: boolean;
    isAi?: boolean;
    aiDescriptionUzLatn?: string;
    aiDescriptionUzCyrl?: string;
    aiDescriptionRu?: string;
    pricings?: PlanPricing[];
    futures?: PlanFuture[];
}

const getActivePricings = (plan: Plan): PlanPricing[] =>
    (plan.pricings ?? [])
        .filter((p) => p.active !== false)
        .sort((a, b) => a.durationMonths - b.durationMonths);

const getDefaultPricing = (plan: Plan): PlanPricing | undefined => getActivePricings(plan)[0];

const computePricing = (pricing?: PlanPricing, promoEnabled: boolean = false) => {
    const basePrice = pricing?.price ?? 0;
    const durationMonths = pricing?.durationMonths ?? 1;
    const hasPromo =
        promoEnabled &&
        pricing?.promotionalPrice !== undefined &&
        pricing?.promotionalPrice !== null &&
        pricing?.promotionalPrice !== basePrice;
    const total = hasPromo ? pricing!.promotionalPrice! : basePrice;
    const originalTotal = hasPromo ? basePrice : null;
    const freeTrial = Boolean(pricing?.freeTrial);
    return { total, originalTotal, hasPromo, durationMonths, freeTrial };
};

const FEATURES_PREVIEW_COUNT = 6;

const PLAN_DISPLAY_ORDER = ["start", "business", "enterprise"];
const FEATURED_PLAN_NAME = "business";

const sortPlansForDisplay = (plans: Plan[]): Plan[] =>
    [...plans].sort((a, b) => {
        const aRank = PLAN_DISPLAY_ORDER.indexOf((a.name ?? "").trim().toLowerCase());
        const bRank = PLAN_DISPLAY_ORDER.indexOf((b.name ?? "").trim().toLowerCase());
        const aIndex = aRank === -1 ? PLAN_DISPLAY_ORDER.length : aRank;
        const bIndex = bRank === -1 ? PLAN_DISPLAY_ORDER.length : bRank;
        return aIndex - bIndex;
    });

const isFeaturedPlan = (plan: Plan): boolean =>
    (plan.name ?? "").trim().toLowerCase() === FEATURED_PLAN_NAME;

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

                setApiPlans(sortPlansForDisplay(activePlans));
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
                py: { xs: 2, md: 4 },
                background: isDark ? "#0B1220" : "rgba(0,0,0,0.02)",
            }}
        >
            <Box sx={{ maxWidth: 1400, mx: "auto", px: { xs: 2, sm: 3 } }}>

                <div className="text-center max-w-3xl mx-auto mb-4 md:mb-6">
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-bold uppercase tracking-wider mb-4"
                    >
                        {t("pricing.badge")}
                    </motion.div>

                    <Typography
                        component={motion.h2}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        sx={{
                            fontSize: { xs: 26, sm: 34, md: 40 },
                            fontWeight: 700,
                            color: isDark ? "#FFFFFF" : "#0F172A",
                            lineHeight: 1.2,
                            mb: .7,
                        }}
                    >
                        {t("pricing.title")}
                    </Typography>

                    <Typography
                        component={motion.p}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 }}
                        sx={{
                            fontSize: { xs: 15, md: 17 },
                            color: "text.secondary",
                            maxWidth: 650,
                            mx: "auto",
                            lineHeight: 1.5,
                        }}
                    >
                        {t("pricing.note")}
                    </Typography>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="flex items-center justify-start md:justify-center gap-3 sm:gap-4 mt-2 hide-scrollbar pb-2 md:pb-0 w-full"
                    >
                        {[
                            t("pricing.benefit1"),
                            t("pricing.benefit2"),
                            t("pricing.benefit3")
                        ].map((benefit, idx) => (
                            <div
                                key={idx}
                                className="flex shrink-0 items-center gap-2.5 px-4 py-2 rounded-full bg-background border border-border shadow-sm hover:border-primary/30 hover:shadow-md transition-all duration-300"
                            >
                                <CheckCircle2 size={18} className="text-primary shrink-0" />
                                <span className="text-sm font-semibold text-foreground/80 whitespace-nowrap">{benefit}</span>
                            </div>
                        ))}
                    </motion.div>
                </div>

                {loading ? (
                    <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
                        <CircularProgress sx={{ color: "#16A34A" }} />
                    </Box>
                ) : (
                    <Box
                        sx={{
                            display: "grid",
                            gridTemplateColumns: {
                                xs: "1fr",
                                md: apiPlans.length <= 2 ? `repeat(${apiPlans.length}, minmax(0, 480px))` : "repeat(3, 1fr)",
                            },
                            justifyContent: "center",
                            alignItems: "start",
                            gap: { xs: 3, md: 4, lg: 5 },
                            width: "100%",
                        }}
                    >
                        {apiPlans.map((plan, i) => (
                            <PricingCard
                                key={plan.id}
                                plan={plan}
                                index={i}
                                isDark={isDark}
                                t={t}
                                getAiDescription={getAiDescription}
                                onSelect={(pricingId) =>
                                    navigate(
                                        pricingId
                                            ? `/activate?planId=${plan.id}&pricingId=${pricingId}`
                                            : `/activate?planId=${plan.id}`,
                                    )
                                }
                            />
                        ))}
                    </Box>
                )}
            </Box>
        </Box>
    );
};

type PricingCardProps = {
    plan: Plan;
    index: number;
    isDark: boolean;
    t: (key: string) => string;
    getAiDescription: (plan: Plan) => string | undefined;
    onSelect: (pricingId?: number) => void;
};

const PricingCard = ({ plan, index, isDark, t, getAiDescription, onSelect }: PricingCardProps) => {
    const isFeatured = isFeaturedPlan(plan);
    const aiDesc = getAiDescription(plan);

    const activePricings = useMemo(() => getActivePricings(plan), [plan]);
    const [selectedPricingId, setSelectedPricingId] = useState<number | undefined>(
        () => getDefaultPricing(plan)?.id,
    );

    const selectedPricing =
        activePricings.find((p) => p.id === selectedPricingId) ?? activePricings[0];

    const pricing = computePricing(selectedPricing, Boolean(plan.isFree));
    const hasPricing = Boolean(selectedPricing);

    const sortedFutures = useMemo(
        () => [...(plan.futures ?? [])].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
        [plan.futures],
    );
    const fallbackFeatures = [
        plan.maxPos ? `${plan.maxPos} ${t("pricing.pos")}` : null,
        plan.maxUsers ? `${plan.maxUsers} ${t("pricing.users")}` : null,
        plan.maxWarehouses ? `${plan.maxWarehouses} ${t("pricing.warehouses")}` : null,
        plan.graceDays ? `${plan.graceDays} ${t("pricing.graceDays")}` : null,
    ].filter(Boolean) as string[];
    const hasFutures = sortedFutures.length > 0;

    const featureList = hasFutures ? sortedFutures.map((f) => f.planFutureName) : fallbackFeatures;

    const [showAllFeatures, setShowAllFeatures] = useState(false);
    const hasMoreFeatures = featureList.length > FEATURES_PREVIEW_COUNT;
    const visibleFeatures = showAllFeatures
        ? featureList
        : featureList.slice(0, FEATURES_PREVIEW_COUNT);

    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.12 }}
            whileHover={{ y: -6 }}
            style={{
                display: "flex",
                width: "100%",
                height: "100%",
            }}
        >
            <Box
                sx={{
                    position: "relative",
                    borderRadius: "22px",
                    bgcolor: isDark ? "#111827" : "#FFFFFF",
                    border: isFeatured ? "2px solid #16A34A" : isDark ? "1px solid #374151" : "1px solid #E5E7EB",
                    p: { xs: 1, sm: 2, md: 3 },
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
                            fontSize: 20,
                            textTransform: "uppercase",
                            letterSpacing: "0.5px",
                            textAlign: "center",
                            width: "100%",
                            mb: 0.5,
                        }}
                    >
                        {plan.name}
                    </Typography>

                    <Tooltip title={plan.description || ""} arrow placement="top">
                        <Typography
                            sx={{
                                fontSize: 16,
                                color: "text.secondary",
                                minHeight: 44,
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden",
                                lineHeight: 1.5,
                                mb: 1,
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
                            mb: 2,
                        }}
                    >

                        {pricing.freeTrial && (
                            <Box
                                sx={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 0.9,
                                    px: 1.8,
                                    py: 0.6,
                                    mt: 1,
                                    mb: 1,
                                    borderRadius: "999px",
                                    background: isDark
                                        ? "linear-gradient(135deg, rgba(22, 163, 74, 0.2) 0%, rgba(22, 163, 74, 0.08) 100%)"
                                        : "linear-gradient(135deg, #ECFDF5 0%, #F0FDF4 100%)",
                                    border: "1px solid",
                                    borderColor: isDark ? "rgba(34, 197, 94, 0.35)" : "rgba(22, 163, 74, 0.22)",
                                    boxShadow: "0 2px 8px rgba(22, 163, 74, 0.06)",
                                }}
                            >
                                <Gift size={18} color="#16A34A" style={{ flexShrink: 0 }} />
                                <Typography
                                    sx={{
                                        fontSize: 14,
                                        color: isDark ? "#CBD5E1" : "#334155",
                                        fontWeight: 600,
                                    }}
                                >
                                    {t("pricing.promoLabel")}{" "}
                                    <Box component="span" sx={{ color: "#16A34A", fontWeight: 700 }}>
                                        {pricing.durationMonths} {t("pricing.month")}{" "}
                                        {Number(pricing.total).toLocaleString("uz-UZ")} {t("pricing.currency")}
                                    </Box>
                                </Typography>
                            </Box>
                        )}

                        {pricing.freeTrial && (
                            <Box
                                sx={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 0.7,
                                    px: 1.6,
                                    py: 0.5,
                                    mb: 1,
                                    borderRadius: "999px",
                                    bgcolor: isDark ? "rgba(139, 92, 246, 0.12)" : "rgba(139, 92, 246, 0.08)",
                                    border: "1px solid",
                                    borderColor: "rgba(139, 92, 246, 0.3)",
                                }}
                            >
                                <Sparkles size={14} color="#8B5CF6" style={{ flexShrink: 0 }} />
                                <Typography sx={{ fontSize: 12.5, color: "#7C3AED", fontWeight: 700 }}>
                                    {t("pricing.freeTrialAvailable")}
                                </Typography>
                            </Box>
                        )}

                        {hasPricing ? (
                            <>
                                <Box sx={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 1 }}>
                                    <Typography
                                        sx={{
                                            fontSize: { xs: 36, md: 42 },
                                            fontWeight: 700,
                                            color: "#16A34A",
                                            lineHeight: 1,
                                            letterSpacing: "-1px",
                                        }}
                                    >
                                        {Number(pricing.total).toLocaleString("uz-UZ")}
                                    </Typography>

                                    <Typography sx={{ fontSize: 24, color: "text.secondary", fontWeight: 500 }}>
                                        {t("pricing.currency")}
                                    </Typography>
                                </Box>

                                <Typography sx={{ fontSize: 26 , fontWeight: 700, color: "text.primary", mt: 0.5 }}>
                                    {pricing.durationMonths} {t("pricing.month")}
                                </Typography>

                                {pricing.originalTotal != null && (
                                    <Typography
                                        sx={{
                                            fontSize: 24,
                                            color: "text.disabled",
                                            textDecoration: "line-through",
                                            fontWeight: 600,
                                        }}
                                    >
                                        {Number(pricing.originalTotal).toLocaleString("uz-UZ")} {t("pricing.currency")}
                                    </Typography>
                                )}

                                {activePricings.length > 1 && (
                                    <Box sx={{ width: "100%", mt: 1 }}>
                                        <Typography
                                            sx={{
                                                fontSize: 12.5,
                                                fontWeight: 700,
                                                color: "text.disabled",
                                                textAlign: "center",
                                                letterSpacing: "0.5px",
                                                mb: 0.75,
                                            }}
                                        >
                                            {t("pricing.selectDuration")}
                                        </Typography>
                                        <Box
                                            sx={{
                                                display: "flex",
                                                justifyContent: "center",
                                                gap: 0.5,
                                                p: 0.5,
                                                borderRadius: "999px",
                                                bgcolor: isDark ? "rgba(255,255,255,0.06)" : "#F1F5F9",
                                                border: "1px solid",
                                                borderColor: isDark ? "rgba(255,255,255,0.08)" : "#E5E7EB",
                                            }}
                                        >
                                            {activePricings.map((item) => {
                                                const isActive = item.id === selectedPricing?.id;
                                                return (
                                                    <Box
                                                        key={item.id}
                                                        component="button"
                                                        type="button"
                                                        onClick={() => setSelectedPricingId(item.id)}
                                                        sx={{
                                                            position: "relative",
                                                            border: "none",
                                                            outline: "none",
                                                            cursor: "pointer",
                                                            flex: 1,
                                                            px: 1.4,
                                                            py: 0.85,
                                                            borderRadius: "999px",
                                                            fontSize: 13,
                                                            fontWeight: 700,
                                                            fontFamily: "inherit",
                                                            transition: "all 0.2s ease",
                                                            bgcolor: isActive ? "#16A34A" : "transparent",
                                                            color: isActive
                                                                ? "#FFFFFF"
                                                                : isDark
                                                                    ? "#CBD5E1"
                                                                    : "#475569",
                                                            boxShadow: isActive
                                                                ? "0 3px 10px rgba(22,163,74,0.35)"
                                                                : "none",
                                                            "&:hover": {
                                                                bgcolor: isActive
                                                                    ? "#15803D"
                                                                    : isDark
                                                                        ? "rgba(255,255,255,0.08)"
                                                                        : "rgba(15,23,42,0.05)",
                                                            },
                                                        }}
                                                    >
                                                        {item.durationMonths} {t("pricing.month")}
                                                        {item.freeTrial && (
                                                            <Box
                                                                component="span"
                                                                sx={{
                                                                    position: "absolute",
                                                                    top: 2,
                                                                    right: 4,
                                                                    width: 6,
                                                                    height: 6,
                                                                    borderRadius: "50%",
                                                                    bgcolor: isActive ? "#FFFFFF" : "#8B5CF6",
                                                                }}
                                                            />
                                                        )}
                                                    </Box>
                                                );
                                            })}
                                        </Box>
                                    </Box>
                                )}
                            </>
                        ) : (
                            <Typography
                                sx={{
                                    fontSize: { xs: 30, md: 36 },
                                    fontWeight: 800,
                                    color: "#16A34A",
                                }}
                            >
                                {plan.isFree ? t("pricing.freeLabel") : "—"}
                            </Typography>
                        )}
                    </Box>

                    <Divider sx={{ my: 1.6, borderColor: isDark ? "#374151" : "#F3F4F6" }} />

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

                    <Box sx={{ display: "flex", flexDirection: "column", gap: 1.6, mb: hasMoreFeatures ? 1.5 : 4 }}>
                        {visibleFeatures.map((f, fi) => (
                            <Box key={fi} sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                                <Box
                                    sx={{
                                        width: 20,
                                        height: 20,
                                        borderRadius: "50%",
                                        border: "1.5px solid #16A34A",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        flexShrink: 0,
                                    }}
                                >
                                    <Check size={12} color="#16A34A" strokeWidth={3} />
                                </Box>
                                <Typography sx={{ fontSize: 14.5, color: isDark ? "#E5E7EB" : "#374151", fontWeight: 500 }}>
                                    {f}
                                </Typography>
                            </Box>
                        ))}
                    </Box>

                    {hasMoreFeatures && (
                        <Box
                            component="button"
                            type="button"
                            onClick={() => setShowAllFeatures((prev) => !prev)}
                            sx={{
                                border: "none",
                                background: "none",
                                display: "flex",
                                alignItems: "center",
                                gap: 0.5,
                                cursor: "pointer",
                                color: "#16A34A",
                                fontWeight: 700,
                                fontSize: 13.5,
                                fontFamily: "inherit",
                                mb: 3,
                                px: 0,
                                "&:hover": { color: "#15803D" },
                            }}
                        >
                            {showAllFeatures ? (
                                <>
                                    {t("pricing.showLess")}
                                    <ChevronUp size={16} />
                                </>
                            ) : (
                                <>
                                    {t("pricing.showMore")}
                                    <ChevronDown size={16} />
                                </>
                            )}
                        </Box>
                    )}
                </Box>

                <Button
                    fullWidth
                    variant={isFeatured ? "contained" : "outlined"}
                    onClick={() => onSelect(selectedPricing?.id)}
                    sx={{
                        height: 48,
                        borderRadius: "12px",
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
};

export default PricingSection;