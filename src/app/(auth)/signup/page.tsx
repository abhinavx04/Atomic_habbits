"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "motion/react";
import { signUpWithEmail } from "@/lib/firebase/auth";
import { signupSchema } from "@/validations/auth-schema";
import type { SignupFormData } from "@/validations/auth-schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ROUTES } from "@/config/site";
import { slideUp } from "@/animations/variants";

export default function SignupPage() {
  const router = useRouter();
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
  });

  async function onSubmit(data: SignupFormData) {
    setError("");
    try {
      await signUpWithEmail(data.email, data.password, data.displayName);
      router.push(ROUTES.dashboard);
    } catch {
      setError("Could not create account. Email may already be in use.");
    }
  }

  return (
    <motion.div
      variants={slideUp}
      initial="initial"
      animate="animate"
      className="flex flex-col gap-8"
    >
      {/* Header */}
      <div className="text-center">
        <h1 className="text-2xl font-semibold text-text-primary">
          Start your journey
        </h1>
        <p className="mt-2 text-sm text-text-secondary">
          Every action is a vote for the person you want to become
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Input
          label="Name"
          type="text"
          placeholder="What should we call you?"
          autoComplete="name"
          error={errors.displayName?.message}
          {...register("displayName")}
        />
        <Input
          label="Email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <Input
          label="Password"
          type="password"
          placeholder="At least 6 characters"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register("password")}
        />

        {error ? (
          <p className="text-[13px] text-danger text-center" role="alert">
            {error}
          </p>
        ) : null}

        <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
          Begin
        </Button>
      </form>

      {/* Footer */}
      <p className="text-center text-sm text-text-secondary">
        Already have an account?{" "}
        <Link
          href={ROUTES.login}
          className="text-accent hover:text-accent-glow transition-colors"
        >
          Sign in
        </Link>
      </p>
    </motion.div>
  );
}
