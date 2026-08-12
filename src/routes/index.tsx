import { createFileRoute } from "@tanstack/react-router";
import { TeaApp } from "@/tea/TeaApp";

export const Route = createFileRoute("/")({
  ssr: false,
  component: Home,
});

function Home() {
  return <TeaApp />;
}
