import { useState } from "react";
import { QuickTransferFormData } from "../config";

interface UseTransferSubmitOptions {
    onSuccess?: () => void;
    onError?: (error: unknown) => void;
}

export function useTransferSubmit(options?: UseTransferSubmitOptions) {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const submit = async (data: QuickTransferFormData) => {
        setIsSubmitting(true);
        try {
            // Simulate API call
            await new Promise((resolve) => setTimeout(resolve, 2000));
            console.log("Transfer data:", data);

            // Show success message or handle success
            alert("Transfer initiated successfully!");

            if (options?.onSuccess) {
                options.onSuccess();
            }
        } catch (error) {
            console.error("Transfer failed:", error);
            alert("Transfer failed. Please try again.");

            if (options?.onError) {
                options.onError(error);
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return {
        submit,
        isSubmitting,
    };
}
