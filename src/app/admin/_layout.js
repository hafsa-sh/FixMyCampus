import { Redirect, Stack } from "expo-router";
import { useAuth } from "../../context/AuthContext";

export default function AdminLayout() {
  const { user, loading } = useAuth();

  if (loading) {
    return null;
  }

  if (!user || user.status !== "Active") {
    return <Redirect href="/login" />;
  }

  if (user.role === "student") {
    return <Redirect href="/student/home" />;
  }

  if (user.role !== "admin") {
    return <Redirect href="/login" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }} />
  );
}