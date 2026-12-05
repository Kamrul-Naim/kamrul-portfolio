import { siGithub } from "simple-icons";

type Props = { className?: string; title?: string };

export function GithubIcon({ className = "h-5 w-5", title }: Props) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden={!title} role={title ? "img" : undefined}>
      {title && <title>{title}</title>}
      <path d={siGithub.path} />
    </svg>
  );
}

export function LinkedinIcon({ className = "h-5 w-5", title }: Props) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden={!title} role={title ? "img" : undefined}>
      {title && <title>{title}</title>}
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.06c.53-.96 1.83-1.97 3.77-1.97 4.03 0 4.77 2.55 4.77 5.86V21h-4v-5.3c0-1.27-.02-2.9-1.85-2.9-1.85 0-2.13 1.38-2.13 2.8V21h-4z" />
    </svg>
  );
}
