import {useLanguage} from "@/contexts/LanguageContext";
import {motion} from "framer-motion";
import {Box, Button, CircularProgress, Typography, useTheme} from "@mui/material";
import {Check, Star, Zap} from "lucide-react";
import {useNavigate} from "react-router-dom";
import {useEffect, useState} from "react";

interface Plan {
    id: number;
    name: string;
    price: number;
    durationMonths: number;
    maxPos: number;
    maxUsers: number;
    maxWarehouses: number;
    graceDays: number;
    description: string;
    active: boolean;
}

const PricingSection = () => {
    const { t } = useLanguage();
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

    return (
        <Box
            id="pricing"
            sx={{
                py: 4,
                background: isDark ? "#0B1220" : "rgba(0,0,0,0.03)",
            }}
        >
            <Box sx={{ maxWidth: 1400, mx: "auto", px: 2 }}>
                <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}>
                    <Box sx={{ textAlign: "center", mb: 6 }}>
                        <Typography
                            sx={{
                                fontSize: { xs: 28, md: 36 },
                                fontWeight: 700,
                                mb: 0.5,
                            }}
                        >
                            {t("pricing.title")}
                        </Typography>

                        <Typography sx={{ fontSize: 18 }}>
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
                            display: "grid",
                            gridTemplateColumns: {
                                xs: "1fr",
                                sm: apiPlans.length === 1 ? "1fr" : "repeat(auto-fit, minmax(300px, 1fr))",
                                md:
                                    apiPlans.length < 3
                                        ? `repeat(${apiPlans.length}, minmax(320px, 400px))`
                                        : "repeat(3, 1fr)",
                            },
                            justifyContent: "center",
                            gap: 4,
                        }}
                    >
                        {apiPlans.map((plan, i) => {
                            const features = [
                                `${plan.maxPos} ${t("pricing.pos")}`,
                                `${plan.maxUsers} ${t("pricing.users")}`,
                                `${plan.maxWarehouses} ${t("pricing.warehouses")}`,
                                `${plan.graceDays} ${t("pricing.graceDays")}`,
                                plan.description || t("pricing.defaultDesc"),
                            ];

                            return (
                                <motion.div
                                    key={plan.id}
                                    initial={{ opacity: 0, y: 40 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.15 }}
                                    whileHover={{ y: -8 }}
                                >
                                    <Box
                                        sx={{
                                            position: "relative",
                                            borderRadius: "16px",
                                            border: "2px solid #22C55E",
                                            p: 4,
                                            display: "flex",
                                            flexDirection: "column",
                                            height: "100%",
                                            transition: "0.3s",
                                            boxShadow: isDark
                                                ? "0 10px 30px rgba(0,0,0,0.4)"
                                                : "0 8px 20px rgba(0,0,0,0.05)",
                                            "&:hover": {
                                                boxShadow: isDark
                                                    ? "0 20px 50px rgba(0,0,0,0.6)"
                                                    : "0 20px 40px rgba(0,0,0,0.1)",
                                            },
                                        }}
                                    >
                                        {i === 1 && (
                                            <Box
                                                sx={{
                                                    position: "absolute",
                                                    top: -16,
                                                    left: "50%",
                                                    transform: "translateX(-50%)",
                                                    background: "#22C55E",
                                                    color: "#fff",
                                                    px: 2,
                                                    py: 0.5,
                                                    borderRadius: "999px",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: 0.5,
                                                    fontSize: 14,
                                                }}
                                            >
                                                <Star size={18} />
                                                {t("pricing.popular")}
                                            </Box>
                                        )}

                                        <Box sx={{ mb: 2 }}>
                                            <Zap size={40} color="#22C55E" />
                                        </Box>

                                        <Typography sx={{ fontSize: 28, fontWeight: 700 }}>
                                            {plan.name}
                                        </Typography>

                                        <Typography sx={{ fontSize: 16, color: "text.secondary", mb: 1 }}>
                                            {plan.durationMonths} {t("pricing.forMonths")}
                                        </Typography>

                                        <Typography
                                            sx={{ fontSize: 28, fontWeight: 700, mb: 2, color: "#16A34A" }}
                                        >
                                            {plan.price.toLocaleString()} {t("pricing.currency")}
                                        </Typography>

                                        <Box sx={{ flex: 1, mb: 4 }}>
                                            {features.map((f, fi) => (
                                                <Box
                                                    key={fi}
                                                    sx={{
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: 1.5,
                                                        mb: 1.5,
                                                        fontSize: 16,
                                                    }}
                                                >
                                                    <Check size={18} color="#22C55E" />
                                                    {f}
                                                </Box>
                                            ))}
                                        </Box>

                                        <Button
                                            fullWidth
                                            sx={{
                                                background: "#16A34A",
                                                color: "#fff",
                                                textTransform: "none",
                                                fontWeight: 600,
                                                fontSize: 16,
                                                py: 1.2,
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