import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Download, HardDriveDownload, Monitor, ShieldCheck, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";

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

    return (
        <section id="download" className="py-4 md:py-6 bg-background border-y border-border/50">
            <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
                <div className="p-2 sm:p-4 rounded-2xl bg-muted/30 border border-border/60">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-border/50">
                        <div>
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-2">
                                <Monitor className="w-3.5 h-3.5" />
                                {t("download.badge")}
                            </div>
                            <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                                {t("download.title")}
                            </h2>
                            <p className="text-sm sm:text-base text-muted-foreground mt-1">
                                {t("download.subtitle")}
                            </p>
                        </div>

                        <div className="flex items-center gap-1.5 text-sm text-muted-foreground shrink-0 bg-background px-3 py-1.5 rounded-lg border border-border/40">
                            <ShieldCheck className="w-4 h-4 text-emerald-500" />
                            <span>{t("download.secure")}</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div className="p-4 sm:p-5 rounded-xl border border-border bg-card flex flex-col justify-between hover:border-primary/40 transition-colors">
                            <div className="flex items-start justify-between gap-2 mb-3">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h3 className="text-base font-bold text-foreground">Windows x64 (64-bit)</h3>
                                        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                                            {t("download.recommended")}
                                        </span>
                                    </div>
                                    <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                                        {t("download.x64Desc")}
                                    </p>
                                </div>
                                <span className="text-sm font-mono text-muted-foreground shrink-0">12.0 MB</span>
                            </div>

                            <Button
                                onClick={() => handleDownload("x64", "k-tech-pos_4.4.8_x64-setup.exe")}
                                disabled={isDownloading === "x64"}
                                className="w-full h-10 text-sm bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-lg mt-2"
                            >
                                <Download className="w-4 h-4 mr-2" />
                                {isDownloading === "x64" ? t("download.loading") : t("download.btnX64")}
                            </Button>
                        </div>

                        <div className="p-4 sm:p-5 rounded-xl border border-border bg-card flex flex-col justify-between hover:border-primary/40 transition-colors">
                            <div className="flex items-start justify-between gap-2 mb-3">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h3 className="text-base font-bold text-foreground">Windows x86 (32-bit)</h3>
                                        <span className="text-xs font-medium px-2 py-0.5 rounded bg-secondary text-secondary-foreground">
                                            {t("download.legacy")}
                                        </span>
                                    </div>
                                    <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                                        {t("download.x86Desc")}
                                    </p>
                                </div>
                                <span className="text-sm font-mono text-muted-foreground shrink-0">11.3 MB</span>
                            </div>

                            <Button
                                variant="outline"
                                onClick={() => handleDownload("x86", "k-tech-pos_4.4.8_x86-setup.exe")}
                                disabled={isDownloading === "x86"}
                                className="w-full h-10 text-sm font-medium rounded-lg mt-2 border-border"
                            >
                                <HardDriveDownload className="w-4 h-4 mr-2 text-primary" />
                                {isDownloading === "x86" ? t("download.loading") : t("download.btnX86")}
                            </Button>
                        </div>

                        <div className="p-4 sm:p-5 rounded-xl border border-border bg-card flex flex-col justify-between hover:border-primary/40 transition-colors">
                            <div className="flex items-start justify-between gap-2 mb-3">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h3 className="text-base font-bold text-foreground">Android Mobile App</h3>
                                        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400">
                                            Google Play
                                        </span>
                                    </div>
                                    <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                                        {t("devices.mobileDesc") || "Smartfonlar va planshetlar orqali boshqarish uchun qulay ilova."}
                                    </p>
                                </div>
                                <Smartphone className="w-5 h-5 text-muted-foreground shrink-0" />
                            </div>

                            <a
                                href="https://play.google.com/store/apps/details?id=com.k_tech.pos&hl=ru"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full mt-2"
                            >
                                <Button
                                    variant="outline"
                                    className="w-full h-10 text-sm font-medium rounded-lg border-border hover:bg-muted/60 transition-all flex items-center justify-center gap-2"
                                >
                                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none">
                                        <path d="M3.609 1.814L13.793 12 3.61 22.186A2.2 2.2 0 0 1 3 20.627V3.373c0-.623.23-1.192.609-1.559z" fill="#00C3FF"/>
                                        <path d="M17.186 8.607L13.793 12l3.393 3.393 3.826-2.186c.642-.367.642-1.247 0-1.614l-3.826-1.986z" fill="#FFC800"/>
                                        <path d="M3.609 1.814L13.793 12l3.393-3.393L6.084.757c-.89-.508-1.895-.272-2.475 1.057z" fill="#00E676"/>
                                        <path d="M13.793 12L3.609 22.186c.58 1.33 1.585 1.565 2.475 1.057l11.102-7.85-3.393-3.393z" fill="#FF3A44"/>
                                    </svg>
                                    <span>Google Play orqali yuklash</span>
                                </Button>
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};