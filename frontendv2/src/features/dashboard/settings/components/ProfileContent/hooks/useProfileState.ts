"use client";

import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "@/store/store";
import { updateUser } from "@/store/slices/authSlice";
import { authAPI } from "@/services/api";

export function useProfileState() {
  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector((state: RootState) => state.auth.user);

  const [form, setForm] = useState({
    name: user?.name ?? "",
    companyName: user?.companyName ?? "",
    legalTradeName: user?.legalTradeName ?? "",
    registeredAddress: "",
    companyMobile: "",
    taxNumber: "",
  });

  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const setField = (key: keyof typeof form) => (val: string) =>
    setForm((f) => ({ ...f, [key]: val }));

  const handleSave = async () => {
    setIsSaving(true);
    setSaveStatus("idle");
    try {
      const res = await authAPI.updateProfile({
        name: form.name || undefined,
        companyName: form.companyName || undefined,
        legalTradeName: form.legalTradeName || undefined,
        registeredAddress: form.registeredAddress || undefined,
        companyMobile: form.companyMobile || undefined,
        taxNumber: form.taxNumber || undefined,
      });
      dispatch(updateUser(res.data.data?.user ?? {}));
      setSaveStatus("success");
      setTimeout(() => setSaveStatus("idle"), 3000);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        "Failed to save changes.";
      setErrorMsg(msg);
      setSaveStatus("error");
    } finally {
      setIsSaving(false);
    }
  };

  return { form, setField, isSaving, saveStatus, errorMsg, handleSave, user };
}
