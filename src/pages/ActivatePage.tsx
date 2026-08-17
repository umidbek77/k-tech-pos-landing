import {useEffect, useState} from "react";
import {Box, Step, StepLabel, Stepper, Typography} from "@mui/material";
import OfferStep from "@/components/steps/OfferStep";
import PhoneStep from "@/components/steps/PhoneStep";
import FormStep from "@/components/steps/FormStep";
import InvoiceStep from "@/components/steps/InvoiceStep";
import PaymentStep from "@/components/steps/PaymentStep";
import RegisterUserStep from "@/components/steps/RegisterUserStep";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {useLanguage} from "@/contexts/LanguageContext";
import {useSearchParams} from "react-router-dom";

interface Plan {
    id: number;
    name: string;
    price: number;
    isFree?: boolean;
    promotionalPrice?: number;
}

const ActivatePage = () => {
    const { t } = useLanguage();
    const [searchParams] = useSearchParams();

    const [activeStep, setActiveStep] = useState(0);

    const [tenantId, setTenantId] = useState<number | null>(() => {
        const saved = localStorage.getItem("activate_tenant_id");
        return saved ? Number(saved) : null;
    });

    const [invoiceId, setInvoiceId] = useState<number | null>(() => {
        const saved = localStorage.getItem("activate_invoice_id");
        return saved ? Number(saved) : null;
    });

    const [phoneNumber, setPhoneNumber] = useState<string>("");
    const [countryId, setCountryId] = useState<string>("");

    const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);

    const [userInfo, setUserInfo] = useState<{
        fullName: string;
        telegramNick?: string;
    }>(() => {
        const saved = localStorage.getItem("activate_user_info");
        return saved ? JSON.parse(saved) : { fullName: "", telegramNick: "" };
    });

    const planId = Number(searchParams.get("planId"));
    const urlStep = searchParams.get("step");

    useEffect(() => {
        const fetchPlanDetails = async () => {
            if (!planId) return;
            try {
                const res = await fetch("https://api.pos.k-tech.uz/api/v1/plans");
                const data = await res.json();
                const content: Plan[] = data?.content || data || [];
                const found = content.find((p) => p.id === planId);
                if (found) {
                    setSelectedPlan(found);
                }
            } catch (e) {
                console.error("Fetch plan error:", e);
            }
        };

        fetchPlanDetails();
    }, [planId]);

    const isFreePlan = Boolean(
        selectedPlan &&
        (selectedPlan.isFree || selectedPlan.price === 0) &&
        (!selectedPlan.promotionalPrice || selectedPlan.promotionalPrice === 0)
    );

    useEffect(() => {
        const pendingStep = localStorage.getItem("pending_activate_step");
        if (urlStep === "5" || pendingStep === "5") {
            setActiveStep(isFreePlan ? 4 : 5);
            localStorage.removeItem("pending_activate_step");
        }
    }, [urlStep, isFreePlan]);

    useEffect(() => {
        if (tenantId) localStorage.setItem("activate_tenant_id", String(tenantId));
        if (invoiceId) localStorage.setItem("activate_invoice_id", String(invoiceId));
        if (userInfo.fullName) localStorage.setItem("activate_user_info", JSON.stringify(userInfo));
    }, [tenantId, invoiceId, userInfo]);

    const steps = isFreePlan
        ? [
            t("activate.step1") || "Oferta",
            t("form.phone") || "Telefon tasdiqlash",
            t("activate.step2") || "Ma'lumotlar",
            t("activate.step3") || "Hisob-faktura",
            t("register.title") || "Foydalanuvchi hisobi",
        ]
        : [
            t("activate.step1") || "Oferta",
            t("form.phone") || "Telefon tasdiqlash",
            t("activate.step2") || "Ma'lumotlar",
            t("activate.step3") || "Hisob-faktura",
            t("activate.step4") || "To'lov",
            t("register.title") || "Foydalanuvchi hisobi",
        ];

    const handleBack = () => {
        setActiveStep((prev) => Math.max(0, prev - 1));
    };

    const handleInvoiceNext = (invoiceData?: any) => {
        const isInvoiceZero = invoiceData?.pendingAmount === 0;
        if (isFreePlan || isInvoiceZero) {
            setActiveStep(isFreePlan ? 4 : 5);
        } else {
            setActiveStep(4);
        }
    };

    return (
        <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
            <Header />

            <Box sx={{ flex: 1, py: 12 }}>
                <Box sx={{ maxWidth: 900, mx: "auto", px: 2 }}>
                    <Typography
                        sx={{ fontSize: 32, fontWeight: 700, textAlign: "center", mb: 3 }}
                    >
                        {t("activate.title")}
                    </Typography>

                    <Stepper
                        activeStep={activeStep}
                        alternativeLabel
                        sx={{
                            mb: 4,
                            "& .MuiStepLabel-label": {
                                color: "#9CA3AF",
                                fontSize: 14,
                                fontWeight: 500,
                            },
                            "& .MuiStepLabel-label.Mui-active": {
                                color: "#22C55E",
                                fontSize: 14,
                                fontWeight: 600,
                            },
                            "& .MuiStepLabel-label.Mui-completed": {
                                color: "#22C55E",
                            },
                            "& .MuiStepIcon-root": {
                                color: "#374151",
                                fontSize: 26,
                            },
                            "& .MuiStepIcon-root.Mui-active": {
                                color: "#22C55E",
                            },
                            "& .MuiStepIcon-root.Mui-completed": {
                                color: "#22C55E",
                            },
                        }}
                    >
                        {steps.map((label) => (
                            <Step key={label}>
                                <StepLabel>{label}</StepLabel>
                            </Step>
                        ))}
                    </Stepper>

                    {activeStep === 0 && (
                        <OfferStep onNext={() => setActiveStep(1)} />
                    )}

                    {activeStep === 1 && (
                        <PhoneStep
                            onBack={handleBack}
                            onNext={(data) => {
                                setPhoneNumber(data.phoneNumber);
                                setCountryId(data.countryId);

                                if (data.tenantId) {
                                    setTenantId(data.tenantId);
                                    setInvoiceId(data.invoiceId ?? null);
                                    setUserInfo({
                                        fullName: data.fullName || "",
                                        telegramNick: data.telegramNick || "",
                                    });
                                    setActiveStep(3);
                                } else {
                                    setActiveStep(2);
                                }
                            }}
                        />
                    )}

                    {activeStep === 2 && (
                        <FormStep
                            initialPhone={phoneNumber}
                            initialCountryId={countryId}
                            onBack={handleBack}
                            onNext={(
                                id: number,
                                existingInvoiceId?: number,
                                contractData?: { fullName: string; telegramNick?: string }
                            ) => {
                                setTenantId(id);
                                setInvoiceId(existingInvoiceId ?? null);
                                if (contractData) {
                                    setUserInfo(contractData);
                                }
                                setActiveStep(3);
                            }}
                        />
                    )}

                    {activeStep === 3 && (tenantId || true) && (
                        <InvoiceStep
                            tenantId={tenantId || 0}
                            planId={planId}
                            invoiceId={invoiceId}
                            setInvoiceId={setInvoiceId}
                            onBack={handleBack}
                            onNext={handleInvoiceNext}
                        />
                    )}

                    {!isFreePlan && activeStep === 4 && (
                        <PaymentStep
                            invoiceId={invoiceId}
                            onBack={handleBack}
                            onNext={() => setActiveStep(5)}
                        />
                    )}

                    {((isFreePlan && activeStep === 4) || (!isFreePlan && activeStep === 5)) && (
                        <RegisterUserStep
                            tenantId={tenantId || 0}
                            fullName={userInfo.fullName || "Foydalanuvchi"}
                            initialUsername={userInfo.telegramNick}
                            onBack={handleBack}
                        />
                    )}
                </Box>
            </Box>

            <Footer />
        </Box>
    );
};

export default ActivatePage;