import { Suspense } from "react";
import { AuthForm } from "../../components/auth/AuthForm";
import { LoadingState } from "../../components/ui/LoadingState";

export default function LoginPage() {
  return (
    <Suspense fallback={<LoadingState label="Preparing login..." />}>
      <AuthForm mode="login" />
    </Suspense>
  );
}
