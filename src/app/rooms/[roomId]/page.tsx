import { notFound } from "next/navigation";
import { HotSeatApp } from "@/components/HotSeatApp";
import { ROOMS } from "@/data/rooms";

export function generateStaticParams() {
  return ROOMS.map((room) => ({ roomId: room.id }));
}

export default async function RoomPage({
  params,
}: {
  params: Promise<{ roomId: string }>;
}) {
  const { roomId } = await params;
  const exists = ROOMS.some((r) => r.id === roomId);
  if (!exists) {
    notFound();
  }
  return <HotSeatApp initialRoomId={roomId} />;
}
