"use client";
import { Icon } from "@/components/art/Icon";
export const PrintButton = ({ label }: { label: string }) => <button type="button" className="btn-main" onClick={() => window.print()}><Icon name="print" />{label}</button>;
