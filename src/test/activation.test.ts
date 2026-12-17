import { describe, expect, it } from "vitest";
import { isValidPhone, extractApiError, toApiLang } from "@/lib/api";
import { isInvoicePaid } from "@/components/steps/PaymentVerifyStep";

describe("api helpers", () => {
  it("validates phone numbers", () => {
    expect(isValidPhone("+998901234567")).toBe(true);
    expect(isValidPhone("998901234567")).toBe(false);
    expect(isValidPhone("+99890")).toBe(false);
  });

  it("extracts API errors with validation cause first", () => {
    expect(extractApiError({ errorMessage: "a", validationErrors: [{ cause: "b" }] }, "x")).toBe("b");
    expect(extractApiError({ errorMessage: "a" }, "x")).toBe("a");
    expect(extractApiError(null, "x")).toBe("x");
  });

  it("maps languages", () => {
    expect(toApiLang("ru")).toBe("RU");
    expect(toApiLang("uz")).toBe("UZ_LATN");
    expect(toApiLang("en")).toBe("UZ_LATN");
  });
});

describe("payment gate", () => {
  it("only unlocks registration for paid invoices", () => {
    expect(isInvoicePaid({ paymentStatus: "PAID" })).toBe(true);
    expect(isInvoicePaid({ paymentStatus: "SUCCESS" })).toBe(true);
    expect(isInvoicePaid({ pendingAmount: 0 })).toBe(true);
    expect(isInvoicePaid({ paymentStatus: "UNPAID", pendingAmount: 100 })).toBe(false);
    expect(isInvoicePaid(null)).toBe(false);
  });
});
