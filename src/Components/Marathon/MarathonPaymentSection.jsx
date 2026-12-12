import { Phone, CreditCard, Copy, Check } from "lucide-react";
import { InputField } from "../shared/FormFields";
import { PAYMENT_METHODS } from "./marathonConstants";

const MarathonPaymentSection = ({
  registrationFee,
  paymentNumbers,
  formData,
  setFormData,
  copiedMethod,
  onCopyNumber,
  onChange,
}) => {
  return (
    <div className="space-y-4 border-t border-slate-200/60 pt-5 dark:border-slate-800/60">
      <div>
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Payment Method (Send Money {registrationFee}৳){" "}
          <span className="text-rose-500">*</span>
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Send Money {registrationFee}৳ to one of the numbers below and enter
          your Sender Number &amp; Transaction ID (TrxID).
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {PAYMENT_METHODS.map((method) => {
          const active = formData.paymentMethod === method;
          const num = paymentNumbers[method] || "N/A";
          return (
            <div
              key={method}
              onClick={() =>
                setFormData((prev) => ({
                  ...prev,
                  paymentMethod: method,
                }))
              }
              className={`cursor-pointer rounded-xl border p-3 transition-all ${
                active
                  ? "border-emerald-500/60 bg-emerald-50/70 ring-2 ring-emerald-500/15 dark:border-emerald-500/50 dark:bg-emerald-950/40"
                  : "border-slate-200/70 bg-slate-50/60 hover:bg-slate-100/70 dark:border-slate-800/60 dark:bg-slate-800/40 dark:hover:bg-slate-800/70"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  {method}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCopyNumber(method, num);
                  }}
                  className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-700"
                  title={`Copy ${method} number`}
                >
                  {copiedMethod === method ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
              <div className="mt-1 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                {num}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <InputField
          label="Sender's Mobile Number"
          name="senderMobileNumber"
          type="tel"
          value={formData.senderMobileNumber}
          onChange={onChange}
          placeholder="Number used to send money"
          icon={Phone}
          required
        />
        <InputField
          label="Transaction ID [TrxID]"
          name="transactionId"
          value={formData.transactionId}
          onChange={onChange}
          placeholder="e.g., BKH9X23A1P"
          icon={CreditCard}
          required
        />
      </div>
    </div>
  );
};

export default MarathonPaymentSection;
