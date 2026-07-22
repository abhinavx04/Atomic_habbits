"use client";

import { useForm, type FieldValues, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { habitSchema } from "@/validations/habit-schema";
import type { HabitSchemaData } from "@/validations/habit-schema";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";

interface AddHabitSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: HabitSchemaData) => Promise<void>;
}

export function AddHabitSheet({
  isOpen,
  onClose,
  onSubmit,
}: AddHabitSheetProps) {
  const [habitType, setHabitType] = useState<"good" | "bad">("good");
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(habitSchema),
    defaultValues: {
      title: "",
      identity: "",
      type: "good" as const,
      cue: "",
      reward: "",
      minimumVersion: "",
    },
  });

  const onFormSubmit: SubmitHandler<FieldValues> = async (data) => {
    setIsSubmittingForm(true);
    try {
      await onSubmit({
        title: data.title as string,
        identity: data.identity as string,
        reward: (data.reward as string) ?? "",
        cue: (data.cue as string) ?? "",
        minimumVersion: (data.minimumVersion as string) ?? "",
        type: habitType,
      });
      reset();
      onClose();
    } finally {
      setIsSubmittingForm(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="New Habit">
      <form
        onSubmit={handleSubmit(onFormSubmit)}
        className="flex flex-col gap-4"
      >
        {/* Type toggle */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setHabitType("good")}
            className={`flex-1 rounded-[var(--radius-md)] px-3 py-2 text-sm font-medium transition-colors ${
              habitType === "good"
                ? "bg-accent/15 text-accent border border-accent/30"
                : "bg-surface border border-border text-text-secondary hover:text-text-primary"
            }`}
          >
            Good Habit
          </button>
          <button
            type="button"
            onClick={() => setHabitType("bad")}
            className={`flex-1 rounded-[var(--radius-md)] px-3 py-2 text-sm font-medium transition-colors ${
              habitType === "bad"
                ? "bg-danger-dim text-danger border border-danger/30"
                : "bg-surface border border-border text-text-secondary hover:text-text-primary"
            }`}
          >
            Bad Habit
          </button>
        </div>

        <Input
          label={habitType === "good" ? "What habit?" : "What to avoid?"}
          placeholder={
            habitType === "good"
              ? "e.g., Morning meditation"
              : "e.g., Doomscrolling"
          }
          error={errors.title?.message as string | undefined}
          {...register("title")}
        />

        <Input
          label="Identity"
          placeholder="I am someone who..."
          error={errors.identity?.message as string | undefined}
          {...register("identity")}
        />

        {habitType === "good" ? (
          <>
            <Input
              label="Minimum version (optional)"
              placeholder="e.g., Meditate for 1 minute"
              error={errors.minimumVersion?.message as string | undefined}
              {...register("minimumVersion")}
            />
            <Input
              label="Reward (optional)"
              placeholder="e.g., Feel calm and centered"
              error={errors.reward?.message as string | undefined}
              {...register("reward")}
            />
            <Input
              label="Cue (optional)"
              placeholder="e.g., After my morning coffee"
              error={errors.cue?.message as string | undefined}
              {...register("cue")}
            />
          </>
        ) : null}

        <div className="mt-2 flex gap-3">
          <Button
            type="button"
            variant="ghost"
            className="flex-1"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="flex-1"
            isLoading={isSubmittingForm}
          >
            Add Habit
          </Button>
        </div>
      </form>
    </Modal>
  );
}
