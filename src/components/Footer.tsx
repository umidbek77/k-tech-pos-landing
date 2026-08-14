import {useLanguage} from "@/contexts/LanguageContext";
import {useTheme} from "next-themes";
import {Instagram, Mail, MapPin, Phone, Send, Youtube} from "lucide-react";
import {Box, Typography} from "@mui/material";

const Footer = () => {
    const { t } = useLanguage();
    const { theme } = useTheme();
    const scrollTo = (href: string) => {
        document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
    };

    const socialLinks = [
        { icon: Send, href: "https://t.me/ktech_pos_support" },
        { icon: Instagram, href: "https://www.instagram.com/ktechpos_official/" },
        { icon: Youtube, href: "https://youtube.com" },
    ];

    return (
        <Box
            component="footer"
            sx={{
                borderTop: "1px solid #D2D1D1FF",
                backdropFilter: "blur(12px)",
                pt: { xs: 2, md: 6 },
                pb: { xs: 4, md: 4 },
            }}
        >
            <Box sx={{ maxWidth: 1400, mx: "auto", px: { xs: 2, sm: 3 } }}>

                <Box
                    sx={{
                        display: "grid",
                        gridTemplateColumns: {
                            xs: "1fr",
                            sm: "1fr 1fr",
                            md: "repeat(4,1fr)",
                        },
                        gap: { xs: 4, sm: 5, md: 6 },
                        mb: 4,
                        textAlign: { xs: "center", md: "left" },
                    }}
                >
                    <Box>
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: { xs: "center", md: "flex-start" },
                                gap: 1.5,
                                mb: 2,
                                cursor: "pointer",
                            }}
                        >
                            <>
                                <Box
                                    component="img"
                                    src={
                                        theme === "dark"
                                            ? "/logo-dark.svg"
                                            : "/logo-light.svg"
                                    }
                                    alt="K-Tech POS"
                                    sx={{
                                        display: { xs: "none", sm: "block" },
                                        height: 48,
                                        width: "auto",
                                        objectFit: "contain",
                                    }}
                                />

                                <Box
                                    component="img"
                                    src={
                                        theme === "dark"
                                            ? "/sm-logo-light.svg"
                                            : "/sm-logo.svg"
                                    }
                                    alt="K-Tech POS"
                                    sx={{
                                        display: { xs: "block", sm: "none" },
                                        height: 38,
                                        width: "auto",
                                        objectFit: "contain",
                                    }}
                                />
                            </>
                        </Box>

                        <Typography
                            sx={{
                                fontSize: { xs: 14, md: 16 },
                                color: "#6B7280",
                                lineHeight: 1.6,
                                maxWidth: { xs: "100%", md: 260 },
                                mx: { xs: "auto", md: 0 },
                            }}
                        >
                            {t("footer.slogan")}
                        </Typography>
                    </Box>

                    <Box>
                        <Typography sx={{ fontSize: 18, fontWeight: 600, mb: 2 }}>
                            {t("footer.product")}
                        </Typography>

                        {[
                            { label: t("footer.features"), href: "#solution" },
                            { label: t("footer.pricing"), href: "#pricing" },
                            { label: t("footer.dashboard"), href: "#hardware" },
                        ].map((item) => (
                            <Typography
                                key={item.href}
                                onClick={() => scrollTo(item.href)}
                                sx={{
                                    fontSize: 15,
                                    color: "#6B7280",
                                    mb: 1.5,
                                    cursor: "pointer",
                                    transition: "0.3s",
                                    "&:hover": { color: "#24c648" },
                                }}
                            >
                                {item.label}
                            </Typography>
                        ))}
                    </Box>

                    <Box>
                        <Typography sx={{ fontSize: 18, fontWeight: 600, mb: 2 }}>
                            {t("footer.contact")}
                        </Typography>

                        {[
                            { icon: Phone, text: "+998 94 239 15 18" },
                            { icon: Mail, text: "info@k-tech.uz" },
                            { icon: MapPin, text: "Urgench, Xorazm" },
                        ].map((item, i) => (
                            <Box
                                key={i}
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: { xs: "center", md: "flex-start" },
                                    gap: 1.5,
                                    mb: 1.5,
                                    fontSize: 15,
                                    color: "#6B7280",
                                    transition: "0.3s",
                                    "&:hover": { color: "#24c648" },
                                }}
                            >
                                <item.icon size={16} color="#22C55E" />
                                {item.text}
                            </Box>
                        ))}
                    </Box>

                    <Box>
                        <Typography sx={{ fontSize: 18, fontWeight: 600, mb: 2 }}>
                            {t("footer.social")}
                        </Typography>

                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: { xs: "center", md: "flex-start" },
                                gap: 1.5,
                            }}
                        >
                            {socialLinks.map((item, i) => (
                                <Box
                                    key={i}
                                    component="a"
                                    href={item.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    sx={{
                                        width: 40,
                                        height: 40,
                                        borderRadius: "10px",
                                        border: "1px solid #E5E7EB",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        cursor: "pointer",
                                        color: "inherit",
                                        textDecoration: "none",
                                        transition: "0.3s",
                                        "&:hover": {
                                            background: "#22C55E",
                                            borderColor: "#22C55E",
                                            color: "#fff",
                                        },
                                    }}
                                >
                                    <item.icon size={18} />
                                </Box>
                            ))}
                        </Box>
                    </Box>
                </Box>

                <Box
                    sx={{
                        borderTop: "1px solid #E5E7EB",
                        pt: 3,
                        display: "flex",
                        flexDirection: { xs: "column", md: "row" },
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 2,
                        textAlign: { xs: "center", md: "left" },
                        fontSize: 14,
                        color: "#6B7280",
                    }}
                >
                    <Typography sx={{ fontSize: 13 }}>
                        © 2025 K-TECH POS. All rights reserved.
                    </Typography>

                    <Box sx={{ display: "flex", gap: 3 }}>
                        <Typography sx={{ cursor: "pointer", "&:hover": { color: "#24c648" } }}>
                            {t("footer.privacy")}
                        </Typography>
                        <Typography sx={{ cursor: "pointer", "&:hover": { color: "#24c648" } }}>
                            {t("footer.terms")}
                        </Typography>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
};

export default Footer;