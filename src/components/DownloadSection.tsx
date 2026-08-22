import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Download, HardDriveDownload, Monitor, ShieldCheck, Smartphone, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, Variants } from "framer-motion";

export const DownloadSection = () => {
    const { t } = useLanguage();
    const [isDownloading, setIsDownloading] = useState<string | null>(null);

    const handleDownload = (version: "x64" | "x86", fileName: string) => {
        setIsDownloading(version);

        const link = document.createElement("a");
        link.href = `/${fileName}`;
        link.setAttribute("download", fileName);
        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => setIsDownloading(null), 1200);
    };

    const containerVariants: Variants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.15 }
        }
    };

    const itemVariants: Variants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
    };

    return (
        <section id="download" className="relative py-4 md:py-6 bg-background overflow-hidden border-y border-border/40">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/5 rounded-full blur-[120px] -z-10 pointer-events-none" />

            <div className="max-w-[1400px] mx-auto px-4 sm:px-6 relative z-10">

                <div className="text-center max-w-3xl mx-auto mb-8 md:mb-4">
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-bold tracking-wide mb-2"
                    >
                        <Monitor className="w-4 h-4" />
                        {t("download.badge")}
                    </motion.div>

                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 }}
                        className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground tracking-tight mb-1"
                    >
                        {t("download.title")}
                    </motion.h2>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="text-base md:text-lg text-muted-foreground"
                    >
                        {t("download.subtitle")}
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3 }}
                        className="inline-flex items-center gap-2 mt-4 px-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-md font-medium"
                    >
                        <ShieldCheck className="w-5 h-5" />
                        <span>{t("download.secure")}</span>
                    </motion.div>
                </div>

                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6"
                >
                    <motion.div
                        variants={itemVariants}
                        whileHover={{ y: -5, scale: 1.01 }}
                        className="relative p-6 sm:p-6 rounded-[2rem] bg-card border border-border shadow-lg flex flex-col justify-between group hover:shadow-2xl hover:border-primary/40 transition-colors duration-300 cursor-pointer"
                    >
                        <div className="relative z-10">
                            <div className="flex items-start justify-between gap-4 mb-4">
                                <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center text-muted-foreground shrink-0 group-hover:text-primary group-hover:bg-primary/10 transition-colors">
                                    <HardDriveDownload className="w-6 h-6" />
                                </div>
                                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 border border-border/50">
                                    {t("download.legacy")}
                                </span>
                            </div>

                            <h3 className="text-xl font-bold text-foreground mb-2">Windows x86 <span className="text-muted-foreground text-base font-medium">(32-bit)</span></h3>
                            <p className="text-muted-foreground text-md leading-relaxed mb-1">
                                {t("download.x86Desc")}
                            </p>
                        </div>

                        <div className="relative z-10 mt-auto pt-4 border-t border-border flex flex-col gap-3">
                            <div className="flex items-center justify-between text-lg">
                                <span className="text-muted-foreground font-medium">{t("download.size")}</span>
                                <span className="font-mono font-bold text-foreground">11.3 MB</span>
                            </div>
                            <Button
                                variant="outline"
                                onClick={() => handleDownload("x86", "k-tech-pos_4.4.8_x86-setup.exe")}
                                disabled={isDownloading === "x86"}
                                className="w-full h-12 text-[19px] font-bold rounded-xl border-border hover:bg-muted transition-all"
                            >
                                {isDownloading === "x86" ? t("download.loading") : t("download.btnX86")}
                            </Button>
                        </div>
                    </motion.div>

                    <motion.div
                        variants={itemVariants}
                        whileHover={{ y: -5, scale: 1.01 }}
                        className="relative p-6 sm:p-6 rounded-[2rem] bg-card border-2 border-primary/40 shadow-2xl shadow-primary/10 flex flex-col justify-between group overflow-hidden hover:shadow-primary/30 transition-shadow duration-300 cursor-pointer"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                        <div className="relative z-10">
                            <div className="flex items-start justify-between gap-4 mb-4">
                                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                                    <Download className="w-6 h-6" />
                                </div>
                                <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 animate-pulse">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    {t("download.recommended")}
                                </span>
                            </div>

                            <h3 className="text-xl font-bold text-foreground mb-2">Windows x64 <span className="text-muted-foreground text-base font-medium">(64-bit)</span></h3>
                            <p className="text-muted-foreground text-md leading-relaxed mb-1">
                                {t("download.x64Desc")}
                            </p>
                        </div>

                        <div className="relative z-10 mt-auto pt-4 border-t border-border/50 flex flex-col gap-3">
                            <div className="flex items-center justify-between text-lg">
                                <span className="text-muted-foreground font-medium">{t("download.size")}</span>
                                <span className="font-mono font-bold text-foreground">12.0 MB</span>
                            </div>
                            <Button
                                onClick={() => handleDownload("x64", "k-tech-pos_4.4.8_x64-setup.exe")}
                                disabled={isDownloading === "x64"}
                                className="w-full h-12 text-[19px] bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl shadow-lg shadow-primary/25 transition-all"
                            >
                                {isDownloading === "x64" ? t("download.loading") : t("download.btnX64")}
                            </Button>
                        </div>
                    </motion.div>

                    <motion.div
                        variants={itemVariants}
                        whileHover={{ y: -5, scale: 1.01 }}
                        className="relative p-6 sm:p-6 rounded-[2rem] bg-card border border-border shadow-lg flex flex-col justify-between group hover:shadow-2xl hover:border-blue-500/40 transition-colors duration-300 cursor-pointer"
                    >
                        <div className="relative z-10">
                            <div className="flex items-start justify-between gap-4 mb-4">
                                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 shrink-0">
                                    <Smartphone className="w-6 h-6" />
                                </div>
                                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400">
                                    Google Play
                                </span>
                            </div>

                            <h3 className="text-xl font-bold text-foreground mb-2">{t("download.androidTitle")}</h3>
                            <p className="text-muted-foreground text-md leading-relaxed mb-1">
                                {t("download.androidDesc")}
                            </p>
                        </div>

                        <div className="relative z-10 mt-auto pt-4 border-t border-border flex flex-col gap-3">
                            <div className="flex items-center justify-between text-sm invisible">
                                <span>-</span>
                            </div>
                            <a
                                href="https://play.google.com/store/apps/details?id=com.k_tech.pos&hl=ru"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full"
                            >
                                <Button
                                    variant="outline"
                                    className="w-full h-12 text-[19px] font-bold rounded-xl border-border hover:bg-blue-500/5 hover:text-blue-600 hover:border-blue-500/30 transition-all flex items-center justify-center gap-2"
                                >
                                    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none">
                                        <path d="M3.609 1.814L13.793 12 3.61 22.186A2.2 2.2 0 0 1 3 20.627V3.373c0-.623.23-1.192.609-1.559z" fill="#00C3FF"/>
                                        <path d="M17.186 8.607L13.793 12l3.393 3.393 3.826-2.186c.642-.367.642-1.247 0-1.614l-3.826-1.986z" fill="#FFC800"/>
                                        <path d="M3.609 1.814L13.793 12l3.393-3.393L6.084.757c-.89-.508-1.895-.272-2.475 1.057z" fill="#00E676"/>
                                        <path d="M13.793 12L3.609 22.186c.58 1.33 1.585 1.565 2.475 1.057l11.102-7.85-3.393-3.393z" fill="#FF3A44"/>
                                    </svg>
                                    <span>{t("download.btnAndroid")}</span>
                                </Button>
                            </a>
                        </div>
                    </motion.div>

                </motion.div>
            </div>
        </section>
    );
};