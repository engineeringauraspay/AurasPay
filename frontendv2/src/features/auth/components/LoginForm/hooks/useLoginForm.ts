"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, DEFAULT_CREDENTIALS } from "../config";

export interface LoginFormData {
    email: string;
    password: string;
    rememberMe: boolean;
}

export function useLoginForm() {
    const [showPassword, setShowPassword] = useState(false);

    const form = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
        defaultValues: DEFAULT_CREDENTIALS,
    });

    const togglePasswordVisibility = () => setShowPassword((prev) => !prev);

    return {
        form,
        showPassword,
        togglePasswordVisibility,
        errors: form.formState.errors,
        register: form.register,
        handleSubmit: form.handleSubmit,
    };
}
