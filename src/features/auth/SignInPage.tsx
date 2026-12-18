import { zodResolver } from "@hookform/resolvers/zod";
import type { SubmitEventHandler } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Spinner from "../../components/ui/Spinner";
import { useToast } from "../../components/ui/useToast";
import { getAuthErrorMessage } from "./authErrors";
import AuthField from "./AuthField";
import AuthPageLayout from "./AuthPageLayout";
import { signInSchema, type SignInFormValues } from "./authSchemas";
import { useAuth } from "./useAuth";

function SignInPage() {
  const navigate = useNavigate();
  const notify = useToast();
  const { user, loading, signIn } = useAuth();
  const {
    clearErrors,
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    setError,
  } = useForm<SignInFormValues>({
    defaultValues: { email: "", password: "" },
    mode: "onTouched",
    resolver: zodResolver(signInSchema),
  });

  const submitCredentials: SubmitHandler<SignInFormValues> = async (values) => {
    clearErrors("root");

    try {
      await signIn(values);
      notify({ tone: "success", message: "You’re signed in." });
      void navigate("/", { replace: true });
    } catch (error: unknown) {
      const message = getAuthErrorMessage(error);
      setError("root", { message, type: "server" });
      notify({ tone: "error", message, announcedInline: true });
    }
  };

  const handleFormSubmit: SubmitEventHandler<HTMLFormElement> = (event) => {
    void handleSubmit(submitCredentials, () => {
      notify({
        tone: "warning",
        message: "Check the highlighted fields to sign in.",
        announcedInline: true,
      });
    })(event);
  };

  if (loading) {
    return (
      <AuthPageLayout
        title="Checking your session"
        description="Please wait while HiSumz restores your account."
      >
        <div className="auth-loading" role="status">
          <Spinner />
          Loading your account...
        </div>
      </AuthPageLayout>
    );
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return (
    <AuthPageLayout
      title="Welcome back"
      description="Sign in to open your summarizer workspace."
    >
      <form
        aria-busy={isSubmitting}
        className="auth-form"
        noValidate
        onSubmit={handleFormSubmit}
      >
        <AuthField
          autoComplete="username"
          autoFocus
          error={errors.email?.message}
          id="sign-in-email"
          label="Email address"
          registration={register("email")}
          type="email"
        />
        <AuthField
          autoComplete="current-password"
          error={errors.password?.message}
          id="sign-in-password"
          label="Password"
          registration={register("password")}
          type="password"
        />
        {errors.root?.message ? <Alert>{errors.root.message}</Alert> : null}
        <Button
          className="mt-1 w-full"
          isLoading={isSubmitting}
          loadingLabel="Signing in..."
          size="lg"
          type="submit"
        >
          Sign in
        </Button>
        <p className="auth-switch">
          New to HiSumz?{" "}
          <Link
            className="text-link"
            to="/sign-up"
          >
            Create an account
          </Link>
        </p>
      </form>
    </AuthPageLayout>
  );
}

export default SignInPage;
