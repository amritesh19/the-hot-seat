import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HotSeatApp } from "@/components/HotSeatApp";
import { ROOMS } from "@/data/rooms";

export function generateStaticParams() {
  return ROOMS.map((room) => ({ roomId: room.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ roomId: string }>;
}): Promise<Metadata> {
  const { roomId } = await params;
  const room = ROOMS.find((r) => r.id === roomId);
  if (!room) return {};
  return {
    title: `${room.title} (${room.targetComp}) — The Hot Seat`,
    description: room.subtitle,
    openGraph: {
      title: `${room.title} — The Hot Seat`,
      description: `${room.targetComp} · ${room.subtitle}`,
      images: [
        {
          url: room.coverImage,
          alt: room.coverAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${room.title} — The Hot Seat`,
      description: `${room.targetComp} · ${room.subtitle}`,
      images: [room.coverImage],
    },
  };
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
