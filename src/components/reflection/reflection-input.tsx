"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { PenLine } from "lucide-react";

interface ReflectionInputProps {
  initialValue: string;
  onSave: (value: string) => void;
}

export function ReflectionInput({ initialValue, onSave }: ReflectionInputProps) {
  const [value, setValue] = useState(initialValue);
  const [isFocused, setIsFocused] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const newValue = e.target.value;
      setValue(newValue);

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        onSave(newValue);
      }, 1000);
    },
    [onSave],
  );

  const handleBlur = useCallback(() => {
    setIsFocused(false);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    onSave(value);
  }, [onSave, value]);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <PenLine className="h-4 w-4 text-text-tertiary" aria-hidden="true" />
        <label
          htmlFor="reflection"
          className="text-[13px] font-medium text-text-secondary"
        >
          Daily Reflection
        </label>
      </div>
      <textarea
        id="reflection"
        value={value}
        onChange={handleChange}
        onFocus={() => setIsFocused(true)}
        onBlur={handleBlur}
        placeholder="How did today go? What did you learn?"
        rows={isFocused || value.length > 0 ? 3 : 1}
        className="w-full resize-none rounded-[var(--radius-md)] border border-border bg-surface p-3 text-sm text-text-primary placeholder:text-text-tertiary transition-all focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent"
      />
    </div>
  );
}
