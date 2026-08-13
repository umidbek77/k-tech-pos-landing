import {Box, Button, Dialog, DialogContent, Typography} from "@mui/material";
import {CheckCircle2, MessageCircle, XCircle} from "lucide-react";
import {useLanguage} from "@/contexts/LanguageContext";

interface ResultModalProps {
    open: boolean;
    isSuccess: boolean;
    title?: string;
    description?: string;
    onClose: () => void;
    onAction?: () => void;
    actionText?: string;
}

const ResultModal = ({open, isSuccess, title, description, onClose, onAction, actionText,}: ResultModalProps) => {
    const { t } = useLanguage();

    const defaultTitle = isSuccess
        ? t("register.success") || "Hisobingiz muvaffaqiyatli yaratildi!"
        : t("invoice.error") || "Xatolik yuz berdi!";

    const defaultDescription = isSuccess
        ? "Tizimga kirish uchun so'raladigan ma'lumotlar ro'yxatdan o'tishda kiritgan telefon raqamingizga SMS shaklida yuborildi, shu ma'lumotdan foydalanib tizimga kiring."
        : "Foydalanuvchi hisobini yaratishda xatolik yuz berdi. Muammoni hal qilish uchun qo'llab-quvvatlash xizmatiga murojaat qiling yoki qayta urinib ko'ring.";

    const handleSuccessClick = () => {
        if (onAction) {
            onAction();
        } else {
            window.location.href = "https://app.pos.k-tech.uz/";
        }
    };

    const handleSupportClick = () => {
        window.open("https://t.me/ktech_pos_support", "_blank", "noopener,noreferrer");
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="xs"
            fullWidth
            slotProps={{
                paper: {
                    sx: {
                        borderRadius: 3,
                        p: 2,
                        textAlign: "center",
                    },
                },
            }}
        >
            <DialogContent sx={{ display: "flex", flexDirection: "column", alignItems: "center", py: 3 }}>
                <Box sx={{ mb: 2 }}>
                    {isSuccess ? (
                        <CheckCircle2 size={64} color="#22C55E" />
                    ) : (
                        <XCircle size={64} color="#EF4444" />
                    )}
                </Box>

                <Typography sx={{ fontSize: 22, fontWeight: 700, mb: 1, color: "text.primary" }}>
                    {title || defaultTitle}
                </Typography>

                <Typography sx={{ fontSize: 15, color: "text.secondary", mb: 3, lineHeight: 1.5 }}>
                    {description || defaultDescription}
                </Typography>

                {isSuccess ? (
                    <Button
                        fullWidth
                        onClick={handleSuccessClick}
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
                        {actionText || t("register.loginBtn") || "Tizimga kirish"}
                    </Button>
                ) : (
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, width: "100%" }}>
                        <Button
                            fullWidth
                            onClick={handleSupportClick}
                            startIcon={<MessageCircle size={20} />}
                            sx={{
                                height: 48,
                                background: "#0088cc",
                                color: "#fff",
                                fontWeight: 600,
                                fontSize: 15,
                                borderRadius: "10px",
                                textTransform: "none",
                                "&:hover": {
                                    background: "#0077b5",
                                },
                            }}
                        >
                            Qo'llab-quvvatlash xizmati (Telegram)
                        </Button>

                        <Button
                            fullWidth
                            variant="outlined"
                            onClick={onClose}
                            sx={{
                                height: 44,
                                borderColor: "#D1D5DB",
                                color: "text.primary",
                                fontWeight: 600,
                                fontSize: 15,
                                borderRadius: "10px",
                                textTransform: "none",
                                "&:hover": {
                                    borderColor: "#9CA3AF",
                                    background: "rgba(0,0,0,0.02)",
                                },
                            }}
                        >
                            {t("common.back") || "Orqaga"}
                        </Button>
                    </Box>
                )}
            </DialogContent>
        </Dialog>
    );
};

export default ResultModal;