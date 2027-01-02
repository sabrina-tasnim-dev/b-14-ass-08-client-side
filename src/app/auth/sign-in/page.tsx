"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Eye, EyeOff, Globe, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

const emailPattern = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

type FieldErrors = { email?: string; password?: string };

function validate(values: { email: string; password: string }): FieldErrors {
  const errors: FieldErrors = {};

  if (!emailPattern.test(values.email)) {
    errors.email = "Enter a valid email address.";
  }
  if (values.password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  } else if (!/[A-Z]/.test(values.password)) {
    errors.password = "Include at least one uppercase letter.";
  } else if (!/[0-9]/.test(values.password)) {
    errors.password = "Include at least one number.";
  }

  return errors;
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-xs text-destructive">{message}</p>;
}

const SignInPage = () => {
  const router = useRouter();
  const [isVisible, setIsVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    const values = {
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
    };

    const nextErrors = validate(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Fill in the details to sign in.");
      return;
    }

    setSubmitting(true);
    const { error } = await authClient.signIn.email(values);
    setSubmitting(false);

    if (error) {
      toast.error(error.message ?? "Unable to sign in.");
      return;
    }

    toast.success("You have logged in successfully!");
    router.push("/");
  };

  const onGoogleSignIn = async () => {
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/",
    });

    if (error) {
      toast.error(error.message ?? "Google sign-in failed.");
    }
  };

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12 sm:py-16">
      <div className="flex w-full max-w-md flex-col gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Welcome back
          </h1>
          <p className="max-w-sm text-sm text-muted-foreground">
            Sign in to see detailed rates, compare studios and manage your
            bookings.
          </p>
        </div>

        <form
          onSubmit={onSubmit}
          noValidate
          className="flex w-full flex-col gap-4 rounded-xl border border-border bg-card p-5 sm:p-6"
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Email address</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="h-9"
              aria-invalid={Boolean(errors.email)}
            />
            <FieldError message={errors.email} />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={isVisible ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Write your password"
                className="h-9 pr-10"
                aria-invalid={Boolean(errors.password)}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="absolute top-1/2 right-1 -translate-y-1/2"
                aria-label={isVisible ? "Hide password" : "Show password"}
                onClick={() => setIsVisible((value) => !value)}
              >
                {isVisible ? <EyeOff /> : <Eye />}
              </Button>
            </div>
            {errors.password ? (
              <FieldError message={errors.password} />
            ) : (
              <p className="text-xs text-muted-foreground">
                At least 8 characters, one uppercase letter and one number.
              </p>
            )}
          </div>

          <Button type="submit" size="lg" disabled={submitting}>
            <LogIn />
            {submitting ? "Signing in..." : "Sign in"}
          </Button>

          <div className="flex flex-col gap-3 border-t border-border pt-4">
            <p className="text-center text-xs text-muted-foreground">OR</p>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={onGoogleSignIn}
            >
              <Globe />
              Continue with Google
            </Button>
          </div>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link
            href="/auth/sign-up"
            className="font-medium text-foreground underline underline-offset-4"
          >
            Sign up
          </Link>
        </p>
      </div>
    </main>
  );
};

export default SignInPage;
