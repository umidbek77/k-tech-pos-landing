import {useCallback, useEffect, useMemo, useState} from "react";
import {Box, Button, CircularProgress, Step, StepLabel, Stepper, Typography} from "@mui/material";
import OfferStep from "@/components/steps/OfferStep";
import PhoneStep from "@/components/steps/PhoneStep";
import FormStep from "@/components/steps/FormStep";
import InvoiceStep from "@/components/steps/InvoiceStep";
import PaymentStep from "@/components/steps/PaymentStep";
import PaymentVerifyStep from "@/components/steps/PaymentVerifyStep";
import RegisterUserStep from "@/components/steps/RegisterUserStep";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {useLanguage} from "@/contexts/LanguageContext";
import {Link as RouterLink, useSearchParams} from "react-router-dom";
import {apiRequest, toApiLang} from "@/lib/api";

interface PlanPricing {
    id: number;
    durationMonths: number;
    price: number;
    promotionalPrice?: number;
    active: boolean;
    freeTrial?: boolean;
}

interface Plan {
    id: number;
    name: string;
    isFree?: boolean;
    pricings?: PlanPricing[];
}

interface UserInfo {
    fullName: string;
    telegramNick?: string;
}

interface ActivateSession {
    tenantId: number | null;
    invoiceId: number | null;
    userInfo: UserInfo;
    planId: number | null;
    pricingId: number | null;
    savedAt: number;
}

type StepId = "offer" | "phone" | "form" | "invoice" | "payment" | "register";
type PlanStatus = "loading" | "ready" | "error" | "notfound";

const SESSION_KEY = "activate_session";
const PENDING_STEP_KEY = "pending_activate_step";
const LEGACY_KEYS = ["activate_tenant_id", "activate_invoice_id", "activate_user_info"];
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

const EMPTY_SESSION: ActivateSession = {
    tenantId: null,
    invoiceId: null,
    userInfo: { fullName: "", telegramNick: "" },
    planId: null,
    pricingId: null,
    savedAt: 0,
};

const toPositiveInt = (v: string | null): number | null => {
    if (!v) return null;
    const n = Number(v);
    return Number.isInteger(n) && n > 0 ? n : null;
};

const readSession = (): ActivateSession => {
    try {
        LEGACY_KEYS.forEach((k) => localStorage.removeItem(k));
        const raw = localStorage.getItem(SESSION_KEY);
        if (!raw) return EMPTY_SESSION;
        const parsed = JSON.parse(raw) as Partial<ActivateSession>;
        if (!parsed.savedAt || Date.now() - parsed.savedAt > SESSION_TTL_MS) {
            localStorage.removeItem(SESSION_KEY);
            return EMPTY_SESSION;
        }
        return {
            tenantId: toPositiveInt(String(parsed.tenantId ?? "")),
            invoiceId: toPositiveInt(String(parsed.invoiceId ?? "")),
            userInfo: {
                fullName: String(parsed.userInfo?.fullName ?? ""),
                telegramNick: String(parsed.userInfo?.telegramNick ?? ""),
            },
            planId: toPositiveInt(String(parsed.planId ?? "")),
            pricingId: toPositiveInt(String(parsed.pricingId ?? "")),
            savedAt: parsed.savedAt,
        };
    } catch {
        return EMPTY_SESSION;
    }
};

const clearSession = () => {
    try {
        localStorage.removeItem(SESSION_KEY);
        localStorage.removeItem(PENDING_STEP_KEY);
        LEGACY_KEYS.forEach((k) => localStorage.removeItem(k));
    } catch {
        /* storage unavailable */
    }
};

const getActivePricing = (plan: Plan | null, pricingId?: number | null): PlanPricing | undefined => {
    if (!plan?.pricings?.length) return undefined;
    const active = plan.pricings.filter((p) => p.active !== false);
    const byId = pricingId ? active.find((p) => p.id === pricingId) : undefined;
    return byId ?? [...active].sort((a, b) => a.durationMonths - b.durationMonths)[0];
};

const ActivatePage = () => {
    const { t, lang } = useLanguage();
    const [searchParams] = useSearchParams();

    const [initialSession] = useState<ActivateSession>(readSession);

    const urlPlanId = toPositiveInt(searchParams.get("planId"));
    const urlPricingId = toPositiveInt(searchParams.get("pricingId"));
    const returnedFromPayment =
        searchParams.get("step") === "5" ||
        (() => {
            try {
                return localStorage.getItem(PENDING_STEP_KEY) === "5";
            } catch {
                return false;
            }
        })();

    // The payment provider may return without planId; fall back to the saved session.
    const planId = urlPlanId ?? initialSession.planId;
    // A session belongs to one plan only; never reuse another plan's tenant/invoice.
    const sessionMatches = initialSession.planId === null || initialSession.planId === planId;

    const [tenantId, setTenantId] = useState<number | null>(sessionMatches ? initialSession.tenantId : null);
    const [invoiceId, setInvoiceId] = useState<number | null>(sessionMatches ? initialSession.invoiceId : null);
    const [userInfo, setUserInfo] = useState<UserInfo>(
        sessionMatches ? initialSession.userInfo : EMPTY_SESSION.userInfo
    );

    const [phoneNumber, setPhoneNumber] = useState<string>("");
    const [countryId, setCountryId] = useState<string>("");

    const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
    const [planStatus, setPlanStatus] = useState<PlanStatus>(planId ? "loading" : "notfound");
    const [planReload, setPlanReload] = useState(0);

    const [stepIndex, setStepIndex] = useState(0);
    const [verifyingPayment, setVerifyingPayment] = useState(false);
    const [returnHandled, setReturnHandled] = useState(false);

    useEffect(() => {
        if (!planId) {
            setPlanStatus("notfound");
            return;
        }
        let cancelled = false;
        setPlanStatus("loading");
        (async () => {
            try {
                const res = await apiRequest<{ content?: Plan[] } | Plan[]>("/plans", { lang: toApiLang(lang) });
                if (!res.ok || !res.data) throw new Error();
                const list: Plan[] = Array.isArray(res.data) ? res.data : res.data.content ?? [];
                const found = list.find((p) => p.id === planId);
                if (cancelled) return;
                if (found) {
                    setSelectedPlan(found);
                    setPlanStatus("ready");
                } else {
                    setPlanStatus("notfound");
                }
            } catch {
                if (!cancelled) setPlanStatus("error");
            }
        })();
        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [planId, planReload]);

    const selectedPricing = getActivePricing(selectedPlan, urlPricingId ?? initialSession.pricingId);

    const hasActivePricing = Boolean(selectedPlan?.pricings?.some((p) => p.active !== false));

    const isFreePlan = Boolean(
        selectedPlan &&
        (!hasActivePricing ||
            (selectedPricing &&
                selectedPricing.price === 0 &&
                (!selectedPricing.promotionalPrice || selectedPricing.promotionalPrice === 0)))
    );

    const isTrial = Boolean(selectedPricing?.freeTrial);
    const skipPaymentStep = isFreePlan || isTrial;

    const stepIds: StepId[] = useMemo(
        () =>
            skipPaymentStep
                ? ["offer", "phone", "form", "invoice", "register"]
                : ["offer", "phone", "form", "invoice", "payment", "register"],
        [skipPaymentStep]
    );
    const currentStep: StepId = stepIds[Math.min(stepIndex, stepIds.length - 1)];
    const goTo = useCallback(
        (id: StepId) => setStepIndex(Math.max(0, stepIds.indexOf(id))),
        [stepIds]
    );

    // Coming back from the payment provider: confirm payment on the server before
    // the registration step can be reached. The ?step=5 URL alone is never trusted.
    useEffect(() => {
        if (planStatus !== "ready" || returnHandled) return;
        setReturnHandled(true);
        if (!returnedFromPayment) return;
        try {
            localStorage.removeItem(PENDING_STEP_KEY);
        } catch {
            /* storage unavailable */
        }
        if (!skipPaymentStep && tenantId && invoiceId) {
            setVerifyingPayment(true);
        }
    }, [planStatus, returnHandled, returnedFromPayment, skipPaymentStep, tenantId, invoiceId]);

    // Persist progress (scoped to the plan/pricing being activated).
    useEffect(() => {
        if (!planId || (!tenantId && !invoiceId)) return;
        try {
            const session: ActivateSession = {
                tenantId,
                invoiceId,
                userInfo,
                planId,
                pricingId: selectedPricing?.id ?? null,
                savedAt: Date.now(),
            };
            localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        } catch {
            /* storage unavailable */
        }
    }, [tenantId, invoiceId, userInfo, planId, selectedPricing?.id]);

    // Steps after the form require a tenant.
    useEffect(() => {
        if (!tenantId && !verifyingPayment && ["invoice", "payment", "register"].includes(currentStep)) {
            goTo("phone");
        }
    }, [tenantId, verifyingPayment, currentStep, goTo]);

    const stepLabels: Record<StepId, string> = {
        offer: t("activate.step1") || "Oferta",
        phone: t("form.phone") || "Telefon tasdiqlash",
        form: t("activate.step2") || "Ma'lumotlar",
        invoice: t("activate.step3") || "Hisob-faktura",
        payment: t("activate.step4") || "To'lov",
        register: t("register.title") || "Foydalanuvchi hisobi",
    };
    const steps = stepIds.map((id) => stepLabels[id]);

    const handleBack = () => setStepIndex((prev) => Math.max(0, prev - 1));

    const handleInvoiceNext = (invoiceData?: { pendingAmount?: number }) => {
        if (skipPaymentStep || invoiceData?.pendingAmount === 0) {
            goTo("register");
        } else {
            goTo("payment");
        }
    };

    const centered = (children: React.ReactNode) => (
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, py: 6, textAlign: "center" }}>
            {children}
        </Box>
    );

    const renderBody = () => {
        if (planStatus === "loading") {
            return centered(<CircularProgress size={36} sx={{ color: "#16A34A" }} />);
        }
        if (planStatus === "error") {
            return centered(
                <>
                    <Typography sx={{ color: "error.main", fontWeight: 500 }}>{t("activate.planLoadError")}</Typography>
                    <Button
                        variant="outlined"
                        onClick={() => setPlanReload((n) => n + 1)}
                        sx={{ textTransform: "none", borderColor: "#22C55E", color: "#22C55E", borderRadius: "10px" }}
                    >
                        {t("common.retry")}
                    </Button>
                </>
            );
        }
        if (planStatus === "notfound") {
            return centered(
                <>
                    <Typography sx={{ fontWeight: 500 }}>{t("activate.invalidPlan")}</Typography>
                    <Button
                        component={RouterLink}
                        to="/#pricing"
                        sx={{ textTransform: "none", background: "#16A34A", color: "#fff", borderRadius: "10px", px: 3, "&:hover": { background: "#15803D" } }}
                    >
                        {t("activate.toPricing")}
                    </Button>
                </>
            );
        }

        if (verifyingPayment && invoiceId) {
            return (
                <PaymentVerifyStep
                    invoiceId={invoiceId}
                    onVerified={() => {
                        setVerifyingPayment(false);
                        goTo("register");
                    }}
                    onFailed={() => {
                        setVerifyingPayment(false);
                        goTo("payment");
                    }}
                />
            );
        }

        return (
            <>
                <Stepper
                        activeStep={stepIndex}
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

                {currentStep === "offer" && <OfferStep onNext={() => goTo("phone")} />}

                {currentStep === "phone" && (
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
                                goTo("invoice");
                            } else {
                                goTo("form");
                            }
                        }}
                    />
                )}

                {currentStep === "form" && (
                    <FormStep
                        initialPhone={phoneNumber}
                        initialCountryId={countryId}
                        onBack={handleBack}
                        onNext={(id: number, existingInvoiceId?: number, contractData?: UserInfo) => {
                            setTenantId(id);
                            setInvoiceId(existingInvoiceId ?? null);
                            if (contractData) {
                                setUserInfo(contractData);
                            }
                            goTo("invoice");
                        }}
                    />
                )}

                {currentStep === "invoice" && tenantId && planId && (
                    <InvoiceStep
                        tenantId={tenantId}
                        planId={planId}
                        pricingId={selectedPricing?.id}
                        invoiceId={invoiceId}
                        setInvoiceId={setInvoiceId}
                        onBack={handleBack}
                        onNext={handleInvoiceNext}
                    />
                )}

                {currentStep === "payment" && (
                    <PaymentStep invoiceId={invoiceId} onBack={handleBack} />
                )}

                {currentStep === "register" && tenantId && (
                    <RegisterUserStep
                        tenantId={tenantId}
                        fullName={userInfo.fullName || "Foydalanuvchi"}
                        initialUsername={userInfo.telegramNick}
                        onBack={skipPaymentStep ? handleBack : undefined}
                        onSuccess={clearSession}
                    />
                )}
            </>
        );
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

                    {renderBody()}
                </Box>
            </Box>

            <Footer />
        </Box>
    );
};

export default ActivatePage;
