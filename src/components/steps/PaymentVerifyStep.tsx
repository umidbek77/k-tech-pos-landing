import {useCallback, useEffect, useRef, useState} from "react";
import {Box, Button, CircularProgress, Typography} from "@mui/material";
import {useLanguage} from "@/contexts/LanguageContext";
import {apiRequest, toApiLang} from "@/lib/api";

interface InvoiceStatus {
    paymentStatus?: string;
    status?: string;
    pendingAmount?: number;
}

const PAID_STATUSES = ["PAID", "SUCCESS"];
const MAX_ATTEMPTS = 8;
const POLL_INTERVAL_MS = 2500;

export const isInvoicePaid = (inv: InvoiceStatus | null): boolean =>
    Boolean(
        inv &&
        (PAID_STATUSES.includes(inv.paymentStatus ?? "") ||
            PAID_STATUSES.includes(inv.status ?? "") ||
            inv.pendingAmount === 0)
    );

/**
 * Gate shown after returning from the payment provider. The registration step
 * is only reachable once the server confirms the invoice is paid.
 */
const PaymentVerifyStep = ({
    invoiceId,
    onVerified,
    onFailed,
}: {
    invoiceId: number;
    onVerified: () => void;
    onFailed: () => void;
}) => {
    const { t, lang } = useLanguage();
    const [checking, setChecking] = useState(true);
    const cancelled = useRef(false);

    const verify = useCallback(async () => {
        setChecking(true);
        for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
            if (cancelled.current) return;
            try {
                const res = await apiRequest<InvoiceStatus>(`/invoices/${invoiceId}`, {
                    lang: toApiLang(lang),
                });
                if (res.ok && isInvoicePaid(res.data)) {
                    if (!cancelled.current) onVerified();
                    return;
                }
            } catch {
                // transient network error: keep polling
            }
            await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));
        }
        if (!cancelled.current) setChecking(false);
    }, [invoiceId, lang, onVerified]);

    useEffect(() => {
        cancelled.current = false;
        verify();
        return () => {
            cancelled.current = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <Box
            sx={{
                p: 6,
                borderRadius: 3,
                border: "1px solid",
                borderColor: "divider",
                background: "background.paper",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 2,
                textAlign: "center",
            }}
        >
            {checking ? (
                <>
                    <CircularProgress size={36} sx={{ color: "#16A34A" }} />
                    <Typography sx={{ fontWeight: 500, color: "text.secondary" }}>
                        {t("activate.verifyingPayment")}
                    </Typography>
                </>
            ) : (
                <>
                    <Typography sx={{ fontWeight: 500, color: "error.main" }}>
                        {t("activate.paymentNotConfirmed")}
                    </Typography>
                    <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", justifyContent: "center" }}>
                        <Button
                            variant="outlined"
                            onClick={verify}
                            sx={{ textTransform: "none", borderColor: "#22C55E", color: "#22C55E", borderRadius: "10px" }}
                        >
                            {t("common.retry")}
                        </Button>
                        <Button
                            onClick={onFailed}
                            sx={{ textTransform: "none", background: "#16A34A", color: "#fff", borderRadius: "10px", "&:hover": { background: "#15803D" } }}
                        >
                            {t("payment.title")}
                        </Button>
                    </Box>
                </>
            )}
        </Box>
    );
};

export default PaymentVerifyStep;
