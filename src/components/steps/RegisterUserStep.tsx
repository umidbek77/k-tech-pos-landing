import {useEffect, useState} from "react";
import {
    Box,
    Button,
    CircularProgress,
    FormHelperText,
    IconButton,
    InputAdornment,
    TextField,
    Typography,
} from "@mui/material";
import {CheckCircle2, Eye, EyeOff, Lock, User, UserCheck} from "lucide-react";
import {useLanguage} from "@/contexts/LanguageContext";
import {generateSignature} from "@/lib/signature.ts";
import {useNavigate} from "react-router-dom";

interface Role {
    id: number;
    code: "SUPER_ADMIN" | "TENANT_ADMIN" | "MANAGER" | "CASHIER" | "DEMO" | "OPERATOR";
    name: string;
}

interface RegisterUserStepProps {
    tenantId: number;
    fullName: string;
    initialUsername?: string;
}

const RegisterUserStep = ({tenantId, fullName, initialUsername = "",}: RegisterUserStepProps) => {
    const { t, lang } = useLanguage();
    const navigate = useNavigate();

    const [username, setUsername] = useState(
        initialUsername.replace("@", "").trim()
    );
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [selectedRoleId, setSelectedRoleId] = useState<number | "">("");

    const [loading, setLoading] = useState(false);
    const [rolesLoading, setRolesLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isSuccess, setIsSuccess] = useState(false);

    const mapLang = () => {
        switch (lang) {
            case "ru":
                return "RU";
            default:
                return "UZ_LATN";
        }
    };

    useEffect(() => {
        const fetchRoles = async () => {
            setRolesLoading(true);
            try {
                const res = await fetch("https://api.pos.k-tech.uz/api/v1/roles", {
                    headers: { lang: mapLang() },
                });

                if (!res.ok) throw new Error();

                const data = await res.json();
                const content: Role[] = data?.content ?? data ?? [];

                const tenantAdminRole = content.find(
                    (r) => r.code === "TENANT_ADMIN"
                );

                if (tenantAdminRole) {
                    setSelectedRoleId(tenantAdminRole.id);
                } else if (content.length > 0) {
                    setSelectedRoleId(content[0].id);
                }
            } catch {
                setError(t("invoice.error") || "Rollarni yuklashda xatolik");
            } finally {
                setRolesLoading(false);
            }
        };

        fetchRoles();
    }, []);

    const handleSubmit = async () => {
        setError(null);

        if (!username || username.length < 3) {
            setError(t("register.username"));
            return;
        }

        if (!password || password.length < 6) {
            setError(t("register.password"));
            return;
        }

        if (password !== confirmPassword) {
            setError(t("register.passwordMismatch"));
            return;
        }

        if (!selectedRoleId) {
            setError(t("invoice.error") || "TENANT_ADMIN rolining ID si topilmadi");
            return;
        }

        setLoading(true);

        try {
            const timestamp = Date.now();

            const dataToSign = `${username}|${fullName}`;
            const signature = await generateSignature(dataToSign, timestamp);

            const res = await fetch(
                `https://api.pos.k-tech.uz/api/v1/authentication/user-registration?timestamp=${timestamp}&signature=${encodeURIComponent(
                    signature
                )}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        lang: mapLang(),
                    },
                    body: JSON.stringify({
                        tenantId: Number(tenantId),
                        username,
                        password,
                        confirmPassword,
                        fullName,
                        imageUrl: "",
                        lang: mapLang(),
                        roleId: Number(selectedRoleId),
                    }),
                }
            );

            const data = await res.json();

            if (res.ok) {
                setIsSuccess(true);
            } else {
                const errMsg =
                    data?.errorMessage ||
                    data?.validationErrors?.[0]?.cause ||
                    t("invoice.error");
                setError(errMsg);
            }
        } catch {
            setError(t("invoice.error"));
        } finally {
            setLoading(false);
        }
    };

    const inputSx = {
        "& .MuiOutlinedInput-root": {
            borderRadius: "10px",
            "& fieldset": { borderColor: "divider" },
            "&:hover fieldset": { borderColor: "#22C55E" },
            "&.Mui-focused fieldset": { borderColor: "#22C55E" },
        },
    };

    if (isSuccess) {
        return (
            <Box
                sx={{
                    p: 4,
                    borderRadius: 3,
                    border: "1px solid",
                    borderColor: "divider",
                    background: "background.paper",
                    textAlign: "center",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
                }}
            >
                <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
                    <CheckCircle2 size={56} color="#22C55E" />
                </Box>

                <Typography sx={{ fontSize: 26, fontWeight: 700, mb: 1 }}>
                    {t("register.success")}
                </Typography>

                <Typography sx={{ fontSize: 16, color: "text.secondary", mb: 4 }}>
                    {t("register.successDesc")}
                </Typography>

                <Button
                    fullWidth
                    onClick={() => navigate("/login")}
                    sx={{
                        height: 48,
                        background: "#16A34A",
                        color: "#fff",
                        fontWeight: 600,
                        fontSize: 16,
                        "&:hover": {
                            background: "#15803D",
                        },
                    }}
                >
                    {t("register.loginBtn")}
                </Button>
            </Box>
        );
    }

    return (
        <Box
            sx={{
                p: 4,
                borderRadius: 3,
                border: "1px solid",
                borderColor: "divider",
                background: "background.paper",
                boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
            }}
        >
            <Typography sx={{ fontSize: 24, fontWeight: 600, mb: 1 }}>
                {t("register.title")}
            </Typography>

            <Typography sx={{ fontSize: 15, color: "text.secondary", mb: 3 }}>
                {t("register.subtitle")}
            </Typography>

            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                    gap: 2,
                }}
            >
                <TextField
                    label={t("register.username")}
                    placeholder="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    sx={inputSx}
                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <User size={18} />
                                </InputAdornment>
                            ),
                        },
                    }}
                />

                <TextField
                    label={t("form.name")}
                    placeholder={t("form.name")}
                    value={fullName}
                    disabled
                    sx={inputSx}
                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <UserCheck size={18} />
                                </InputAdornment>
                            ),
                        },
                    }}
                />

                <TextField
                    label={t("register.password")}
                    type={showPassword ? "text" : "password"}
                    placeholder={t("register.password")}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    sx={inputSx}
                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Lock size={18} />
                                </InputAdornment>
                            ),
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        edge="end"
                                        size="small"
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </IconButton>
                                </InputAdornment>
                            ),
                        },
                    }}
                />

                <TextField
                    label={t("register.confirmPassword")}
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder={t("register.confirmPassword")}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    sx={inputSx}
                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Lock size={18} />
                                </InputAdornment>
                            ),
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton
                                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                                        edge="end"
                                        size="small"
                                    >
                                        {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </IconButton>
                                </InputAdornment>
                            ),
                        },
                    }}
                />

                {error && (
                    <Box sx={{ gridColumn: "1 / -1" }}>
                        <FormHelperText
                            error
                            sx={{
                                fontSize: "14px",
                                textAlign: "center",
                                fontWeight: 500,
                            }}
                        >
                            {error}
                        </FormHelperText>
                    </Box>
                )}

                <Box sx={{ gridColumn: "1 / -1", mt: 1 }}>
                    <Button
                        fullWidth
                        disabled={loading || rolesLoading}
                        onClick={handleSubmit}
                        sx={{
                            height: 48,
                            background: "#16A34A",
                            color: "#fff",
                            fontWeight: 600,
                            fontSize: 16,
                            "&:hover": {
                                background: "#15803D",
                            },
                        }}
                    >
                        {loading ? (
                            <CircularProgress size={22} sx={{ color: "#fff" }} />
                        ) : (
                            t("register.submit")
                        )}
                    </Button>
                </Box>
            </Box>
        </Box>
    );
};

export default RegisterUserStep;