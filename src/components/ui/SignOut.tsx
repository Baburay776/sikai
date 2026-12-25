import { signOutAction } from "@/app/actions";
export const SignOut = ({ label, className = "btn-soft" }: { label: string; className?: string }) => <form action={signOutAction}><button className={className}>{label}</button></form>;
