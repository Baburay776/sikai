import { OfflineApp } from "./OfflineApp";
export const metadata = { title: "Offline" };
/** Stored on the phone by public/sw.js. It holds nothing personal: names and missions come from the device. */
export default function Page() { return <OfflineApp />; }
