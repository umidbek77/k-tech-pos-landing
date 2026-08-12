import {Box, Button, Dialog, DialogContent, Typography} from "@mui/material";
import {CheckCircle2, XCircle} from "lucide-react";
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
        ? t("register.success") || "Muvaffaqiyatli yaratildi!"
        : t("invoice.error") || "Xatolik yuz berdi!";

    const defaultDescription = isSuccess
        ? "Siz yaratgan foydalanuvchi ma'lumotlari ro'yxatdan o'tishda kiritilgan telefon raqamga SMS tarzida jo'natildi."
        : "Foydalanuvchi hisobini yaratishda xatolik yuz berdi. Iltimos, ma'lumotlarni tekshirib qayta urinib ko'ring.";

    const handleButtonClick = () => {
        if (onAction) {
            onAction();
        } else if (isSuccess) {
            window.location.href = "https://app.pos.k-tech.uz/";
        } else {
            onClose();
        }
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

                <Button
                    fullWidth
                    onClick={handleButtonClick}
                    sx={{
                        height: 48,
                        background: isSuccess ? "#16A34A" : "#EF4444",
                        color: "#fff",
                        fontWeight: 600,
                        fontSize: 16,
                        borderRadius: "10px",
                        textTransform: "none",
                        "&:hover": {
                            background: isSuccess ? "#15803D" : "#DC2626",
                        },
                    }}
                >
                    {actionText || (isSuccess ? t("register.loginBtn") || "Tizimga kirish" : t("common.back") || "Yopish")}
                </Button>
            </DialogContent>
        </Dialog>
    );
};

export default ResultModal;