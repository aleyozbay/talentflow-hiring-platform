export const VALIDATION_PATTERNS = {
    EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    PHONE: /^05\d{9}$/,
    ONLY_DIGITS: /^\d+$/,
    EMAIL_STR: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$",
    PHONE_STR: "^05\\d{9}$",
};


export const VALIDATION_MESSAGES = {
    REQUIRED: (label: string) => `${label} alanı zorunludur.`,
    EMAIL_INVALID: "Geçerli bir e-posta adresi giriniz.",
    PHONE_INVALID: "Telefon formatı geçersiz. 05 ile başlamalı ve 11 haneli olmalıdır (örn: 05551234567).",
    MIN_LENGTH: (label: string, min: number) => `${label} en az ${min} karakter olmalı.`,
    MAX_LENGTH: (label: string, max: number) => `${label} en fazla ${max} karakter olabilir.`,
    GENERIC_INVALID: (label: string) => `${label} formatı geçersiz.`,
};

export const validateField = (
    value: any,
    field: {
        label: string;
        type?: string;
        required?: boolean;
        pattern?: string | RegExp;
        minLength?: number;
        maxLength?: number;
    }
): string => {
    const { label, type, required, pattern, minLength, maxLength } = field;

    // Required control
    if (required && (!value || (typeof value === "string" && value.trim() === ""))) {
        return VALIDATION_MESSAGES.REQUIRED(label);
    }

    // If no value and not required, it's valid
    if (!value) return "";

    const stringValue = String(value);

    // Email control
    if (type === "email" && !VALIDATION_PATTERNS.EMAIL.test(stringValue)) {
        return VALIDATION_MESSAGES.EMAIL_INVALID;
    }

    // Phone control
    if (type === "tel" && !VALIDATION_PATTERNS.PHONE.test(stringValue)) {
        return VALIDATION_MESSAGES.PHONE_INVALID;
    }

    // Custom pattern control
    if (pattern) {
        const regex = typeof pattern === "string" ? new RegExp(pattern) : pattern;
        if (!regex.test(stringValue)) {
            if (type === "tel") return VALIDATION_MESSAGES.PHONE_INVALID;
            if (type === "email") return VALIDATION_MESSAGES.EMAIL_INVALID;
            return VALIDATION_MESSAGES.GENERIC_INVALID(label);
        }
    }

    // Min length control
    if (minLength && stringValue.length < minLength) {
        return VALIDATION_MESSAGES.MIN_LENGTH(label, minLength);
    }

    // Max length control
    if (maxLength && stringValue.length > maxLength) {
        return VALIDATION_MESSAGES.MAX_LENGTH(label, maxLength);
    }

    return "";
};

export const cleanDigits = (value: string): string => {
    return value.replace(/\D/g, "");
};

export const formatPhoneNumber = (value: string): string => {
    return cleanDigits(value);
};

