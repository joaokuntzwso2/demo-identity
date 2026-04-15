import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { PageLayout } from "../components/PageLayout";
import { Loading } from "../components/Loading";
import { useAuth } from "../auth/useAuth";

export function Callback() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading) {
      navigate(isAuthenticated ? "/dashboard" : "/login", { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);

  return (
    <PageLayout
      title="Completing sign-in"
      subtitle="Processing the authentication response from WSO2 Identity Server."
    >
      <Loading label="Finalizing session…" />
    </PageLayout>
  );
}