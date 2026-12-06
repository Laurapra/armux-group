import type { SVGProps } from "react";

/** Ícono de bota de seguridad con el mismo trazo que lucide-react. */
export function BootIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M7 3h7v7.5l5.2 2.1A3 3 0 0 1 21 15.4V17H4v-3.5L7 12z" />
      <path d="M4 17v3h17v-3" />
      <path d="M11 6.5h3" />
      <path d="M11 9.5h3" />
      <path d="M9.5 20v-3" />
    </svg>
  );
}
