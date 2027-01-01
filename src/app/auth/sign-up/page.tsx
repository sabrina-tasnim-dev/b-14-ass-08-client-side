"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Check, Eye, EyeOff, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

const emailPattern = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

type FieldErrors = {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
};

function validate(values: {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}): FieldErrors {
  const errors: FieldErrors = {};

  if (values.name.trim().length < 3) {
    errors.name = "Name should be at least 3 characters.";
  }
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
  if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return errors;
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-xs text-destructive">{message}</p>;
}

function PasswordField({
  id,
  name,
  label,
  placeholder,
  autoComplete,
  isVisible,
  onToggle,
  error,
}: {
  id: string;
  name: string;
  label: string;
  placeholder: string;
  autoComplete: string;
  isVisible: boolean;
  onToggle: () => void;
  error?: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          name={name}
          type={isVisible ? "text" : "password"}
          autoComplete={autoComplete}
          placeholder={placeholder}
          className="h-9 pr-10"
          aria-invalid={Boolean(error)}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="absolute top-1/2 right-1 -translate-y-1/2"
          aria-label={isVisible ? "Hide password" : "Show password"}
          onClick={onToggle}
        >
          {isVisible ? <EyeOff /> : <Eye />}
        </Button>
      </div>
      {error ? (
        <FieldError message={error} />
      ) : (
        <p className="text-xs text-muted-foreground">
          At least 8 characters, one uppercase letter and one number.
        </p>
      )}
    </div>
  );
}

const SignUpPage = () => {
  const router = useRouter();
  const [isVisible, setIsVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    const values = {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
      confirmPassword: String(form.get("confirmPassword") ?? ""),
    };

    const nextErrors = validate(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Fill in the details to create your account.");
      return;
    }

    setSubmitting(true);
    const { error } = await authClient.signUp.email({
      name: values.name.trim(),
      email: values.email,
      password: values.password,
    });
    setSubmitting(false);

    if (error) {
      toast.error(error.message ?? "Unable to create your account.");
      return;
    }

    toast.success("Your account has been created!");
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
            Create your account
          </h1>
          <p className="max-w-sm text-sm text-muted-foreground">
            Join StudioSpace to book creative studios by the hour and manage
            your listings.
          </p>
        </div>

        <form
          onSubmit={onSubmit}
          noValidate
          className="flex w-full flex-col gap-4 rounded-xl border border-border bg-card p-5 sm:p-6"
        >
          <h2 className="text-base font-semibold text-center">
            Sign up for StudioSpace
          </h2>

          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Your name</Label>
            <Input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Full name"
              className="h-9"
              aria-invalid={Boolean(errors.name)}
            />
            <FieldError message={errors.name} />
          </div>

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

          <PasswordField
            id="password"
            name="password"
            label="Password"
            placeholder="Write your password"
            autoComplete="new-password"
            isVisible={isVisible}
            onToggle={() => setIsVisible((value) => !value)}
            error={errors.password}
          />

          <PasswordField
            id="confirmPassword"
            name="confirmPassword"
            label="Confirm password"
            placeholder="Repeat your password"
            autoComplete="new-password"
            isVisible={isVisible}
            onToggle={() => setIsVisible((value) => !value)}
            error={errors.confirmPassword}
          />

          <div className="flex gap-3 pt-1">
            <Button type="submit" size="lg" className="flex-1" disabled={submitting}>
              <Check />
              {submitting ? "Creating..." : "Sign up"}
            </Button>
            <Button type="reset" variant="outline" size="lg">
              Reset
            </Button>
          </div>

          <div className="flex flex-col gap-3 border-t border-border pt-4">
            <p className="text-center text-xs text-muted-foreground">OR</p>
            <Button type="button" variant="outline" size="lg" onClick={onGoogleSignIn}>
              <Globe />
              Continue with Google
            </Button>
          </div>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href="/auth/sign-in"
            className="font-medium text-foreground underline underline-offset-4"
          >
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
};

export default SignUpPage;
