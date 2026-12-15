import LoginClient from "./LoginClient";

export default async function Login({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const { e } = await searchParams;
  return <LoginClient error={e ?? null} bot={process.env.NEXT_PUBLIC_BOT_USERNAME ?? ""} channel={process.env.CHANNEL_URL ?? ""} />;
}
