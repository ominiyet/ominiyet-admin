"use client";

import React, { useEffect } from "react";
import { AlertTriangle, Trash2, Info, AlertCircle, Loader2 } from "lucide-react";

export interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title?: string;
  message?: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  variant?: "danger" | "warning" | "info" | "primary";
  isLoading?: boolean;
}

export default function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Action",
  message = "Are you sure you want to proceed?",
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "danger",
  isLoading = false,
}: ConfirmationModalProps) {
  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isLoading) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isLoading, onClose]);

  if (!isOpen) return null;

  const getIcon = () => {
    switch (variant) {
      case "danger":
        return <Trash2 className="w-5 h-5 text-[#D93025]" />;
      case "warning":
        return <AlertTriangle className="w-5 h-5 text-[#F29900]" />;
      case "info":
        return <Info className="w-5 h-5 text-[#1A73E8]" />;
      case "primary":
      default:
        return <AlertCircle className="w-5 h-5 text-[#1A73E8]" />;
    }
  };

  const getIconBg = () => {
    switch (variant) {
      case "danger":
        return "bg-[#FCE8E6]";
      case "warning":
        return "bg-[#FEF7E0]";
      case "info":
      case "primary":
      default:
        return "bg-[#E8F0FE]";
    }
  };

  const getConfirmButtonClasses = () => {
    switch (variant) {
      case "danger":
        return "bg-[#D93025] hover:bg-[#B3261E] text-white focus:ring-red-200";
      case "warning":
        return "bg-[#F29900] hover:bg-[#D98200] text-white focus:ring-amber-200";
      case "info":
      case "primary":
      default:
        return "bg-[#1A73E8] hover:bg-[#1557B0] text-white focus:ring-blue-200";
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px] animate-fadeIn transition-opacity"
      onClick={() => {
        if (!isLoading) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div
        className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#DADCE0] transition-all transform animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-4">
          <div
            className={`w-11 h-11 rounded-xl ${getIconBg()} flex items-center justify-center shrink-0 mt-0.5`}
          >
            {getIcon()}
          </div>
          <div className="flex-1 min-w-0">
            <h3
              id="confirm-modal-title"
              className="text-base font-semibold text-[#202124] leading-snug"
            >
              {title}
            </h3>
            <div className="text-xs text-[#5F6368] mt-1.5 leading-relaxed break-words">
              {message}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 mt-6 pt-4 border-t border-[#F1F3F4]">
          <button
            type="button"
            disabled={isLoading}
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-[#DADCE0] text-xs font-semibold text-[#3C4043] hover:bg-[#F8F9FA] active:bg-[#F1F3F4] transition-colors disabled:opacity-50 cursor-pointer"
          >
            {cancelText}
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={onConfirm}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all shadow-sm focus:outline-none focus:ring-2 flex items-center gap-1.5 disabled:opacity-50 cursor-pointer ${getConfirmButtonClasses()}`}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              confirmText
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
