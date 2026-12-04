import { Redirect, Stack } from "expo-router";
import { useAuth } from "../../context/AuthContext";

export default function StudentLayout() {
  const { user } = useAuth();

  if (!user || user.role !== "student") {
    return <Redirect href="/login" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }} />
  );
}