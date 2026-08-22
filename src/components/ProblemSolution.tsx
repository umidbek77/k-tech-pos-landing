import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { AnimatePresence, motion, Variants } from "framer-motion";
import {
    AlertCircle,
    ArrowRightCircle,
    CheckCircle2,
    PackageOpen,
    ShoppingBag,
    Store,
    Zap
} from "lucide-react";
import { Box, Typography } from "@mui/material";

const ProblemSolution = () => {
    const { t } = useLanguage();
    const [activeTab, setActiveTab] = useState(0);

    const useCases = [
        {
            id: "supermarket",
            icon: Store,
            tabLabel: t("cases.tab1"),
            problem: t("cases.prob1"),
            solution: t("cases.sol1"),
            features: [
                t("cases.feat1_1"),
                t("cases.feat1_2"),
                t("cases.feat1_3"),
            ],
            image: "/img-15.jpg",
        },
        {
            id: "wholesale",
            icon: PackageOpen,
            tabLabel: t("cases.tab2"),
            problem: t("cases.prob2"),
            solution: t("cases.sol2"),
            features: [
                t("cases.feat2_1"),
                t("cases.feat2_2"),
                t("cases.feat2_3"),
            ],
            image: "/img-16.jpg",
        },
        {
            id: "boutique",
            icon: ShoppingBag,
            tabLabel: t("cases.tab3"),
            problem: t("cases.prob3"),
            solution: t("cases.sol3"),
            features: [
                t("cases.feat3_1"),
                t("cases.feat3_2"),
                t("cases.feat3_3"),
            ],
            image: "/img-17.jpg",
        },
    ];

    const containerVariants: Variants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.15 }
        },
        exit: { opacity: 0, transition: { duration: 0.2 } }
    };

    const cardVariants: Variants = {
        hidden: { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { type: "spring", stiffness: 250, damping: 20 }
        }
    };

    return (
        <Box
            id="solution"
            sx={{
                position: "relative",
                py: { xs: 2, md: 4 },
                backgroundColor: "background.default",
                overflow: "hidden",
            }}
        >
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
            <div className="absolute top-1/3 right-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[150px] -z-10 pointer-events-none" />

            <div className="container mx-auto px-4 sm:px-6 max-w-[1400px]">

                <div className="text-center max-w-3xl mx-auto mb-4 md:mb-6">
                    <Typography
                        sx={{
                            color: "#16A34A",
                            fontWeight: 700,
                            fontSize: { xs: 13, md: 15 },
                            letterSpacing: "1px",
                            textTransform: "uppercase",
                            mb: 1.5,
                        }}
                    >
                        {t("cases.badge")}
                    </Typography>

                    <Typography
                        sx={{
                            fontSize: { xs: 26, sm: 34, md: 40 },
                            fontWeight: 700,
                            lineHeight: 1.2,
                            color: "text.primary",
                            mb: 1,
                        }}
                    >
                        {t("cases.title")}
                    </Typography>

                    <Typography
                        sx={{
                            fontSize: { xs: 15, md: 17 },
                            color: "text.secondary",
                            maxWidth: "700px",
                            mx: "auto"
                        }}
                    >
                        {t("cases.subtitle")}
                    </Typography>
                </div>

                <div className="flex justify-center mb-4 md:mb-8">
                    <div className="inline-flex flex-col sm:flex-row bg-muted/40 p-1.5 rounded-[2.5rem] sm:rounded-full border border-border/50 backdrop-blur-md">
                        {useCases.map((useCase, index) => {
                            const Icon = useCase.icon;
                            const isActive = activeTab === index;

                            return (
                                <button
                                    key={useCase.id}
                                    onClick={() => setActiveTab(index)}
                                    className={`
                                        relative flex items-center gap-2.5 px-6 py-3.5 rounded-full text-[15px] sm:text-base font-semibold transition-colors duration-300 outline-none
                                        ${isActive ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"}
                                    `}
                                >
                                    {isActive && (
                                        <motion.div
                                            layoutId="active-pill"
                                            className="absolute inset-0 bg-primary shadow-lg shadow-primary/25 rounded-full -z-10"
                                            transition={{ type: "spring", stiffness: 350, damping: 25 }}
                                        />
                                    )}
                                    <Icon className="w-5 h-5" />
                                    <span>{useCase.tabLabel}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="relative">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6"
                        >
                            <motion.div
                                variants={cardVariants}
                                className="lg:col-span-5 relative h-[300px] sm:h-[400px] lg:h-full min-h-[400px] rounded-2xl overflow-hidden group shadow-xl border border-border/50"
                            >
                                <img
                                    src={useCases[activeTab].image}
                                    alt={useCases[activeTab].tabLabel}
                                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                                <div className="absolute bottom-6 left-6 right-6">
                                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white text-xs font-bold uppercase tracking-wider mb-2">
                                        <ArrowRightCircle className="w-4 h-4" />
                                        Avtomatlashtirilgan
                                    </div>
                                    <h3 className="text-white text-xl font-bold leading-tight">
                                        {useCases[activeTab].tabLabel}
                                    </h3>
                                </div>
                            </motion.div>

                            <div className="lg:col-span-7 flex flex-col gap-3">

                                <motion.div
                                    variants={cardVariants}
                                    className="bg-red-500/5 border border-red-500/15 rounded-2xl p-2 sm:p-4"
                                >
                                    <div className="flex items-center gap-2.5 mb-1">
                                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-red-500/10 text-red-500">
                                            <AlertCircle className="w-4 h-4" />
                                        </div>
                                        <h4 className="text-red-500 font-bold text-md tracking-widest uppercase">
                                            {t("cases.task")}
                                        </h4>
                                    </div>
                                    <p className="text-foreground/80 font-medium text-[1.09rem] leading-relaxed">
                                        {useCases[activeTab].problem}
                                    </p>
                                </motion.div>

                                <motion.div
                                    variants={cardVariants}
                                    className="bg-card border border-border/60 shadow-lg rounded-2xl p-4 sm:p-4 flex-1 flex flex-col relative overflow-hidden"
                                >
                                    <div className="absolute -top-12 -right-12 w-40 h-40 bg-primary/10 rounded-full blur-[40px] pointer-events-none" />

                                    <div className="flex items-center gap-2.5 mb-2 relative z-10">
                                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/15 text-primary">
                                            <Zap className="w-4 h-4" />
                                        </div>
                                        <h4 className="text-primary font-bold text-md tracking-widest uppercase">
                                            {t("cases.solution")}
                                        </h4>
                                    </div>

                                    <p className="text-foreground text-[1.05rem] leading-relaxed mb-6 relative z-10">
                                        {useCases[activeTab].solution}
                                    </p>

                                    <div className="mt-auto flex flex-wrap gap-3 relative z-10">
                                        {useCases[activeTab].features.map((feature, idx) => (
                                            <div
                                                key={idx}
                                                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-muted/50 border border-border/50 text-sm font-semibold text-foreground/80 hover:bg-primary/10 hover:border-primary/30 transition-colors"
                                            >
                                                <CheckCircle2 className="w-4 h-4 text-primary" />
                                                {feature}
                                            </div>
                                        ))}
                                    </div>
                                </motion.div>

                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </Box>
    );
};

export default ProblemSolution;