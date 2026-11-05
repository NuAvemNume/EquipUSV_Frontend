export type EquipmentStatus = "Available" | "Unavailable" | "Maintenance";

export interface Equipment {
  name: string;
  category: string;
  status: EquipmentStatus;
  maxBookingDays: number;
  assetId: string;
  image: string;
}

export const equipment: Equipment[] = [
  {
    name: "Sony Alpha A7 IV",
    category: "Cameras",
    status: "Available",
    maxBookingDays: 7,
    assetId: "CAM-042",
    image:
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Canon EOS R6 Kit",
    category: "Cameras",
    status: "Unavailable",
    maxBookingDays: 7,
    assetId: "CAM-018",
    image:
      "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "RØDE Podcast Studio",
    category: "Audio",
    status: "Available",
    maxBookingDays: 3,
    assetId: "AUD-033",
    image:
      "https://images.unsplash.com/photo-1495707902641-75cac588d2e9?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "DJI Ronin RS 3",
    category: "Video",
    status: "Maintenance",
    maxBookingDays: 5,
    assetId: "VID-014",
    image:
      "https://images.unsplash.com/photo-1512790182412-b19e6d62bc39?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "MacBook Pro 14″",
    category: "Computing",
    status: "Available",
    maxBookingDays: 14,
    assetId: "LAP-067",
    image:
      "https://images.unsplash.com/photo-1580707221190-bd94d9087b7f?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Epson Projector 4K",
    category: "Presentation",
    status: "Available",
    maxBookingDays: 2,
    assetId: "PRO-021",
    image:
      "https://images.unsplash.com/photo-1502982720700-bfff97f2ecac?auto=format&fit=crop&w=900&q=80",
  },
];
