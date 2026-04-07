import { Suspense } from "react";
import { AuthForm } from "../../components/auth/AuthForm";
import { LoadingState } from "../../components/ui/LoadingState";

export default function RegisterPage() {
  return (
    <Suspense fallback={<LoadingState label="Preparing registration..." />}>
      <AuthForm mode="register" />
    </Suspense>
  );
}
