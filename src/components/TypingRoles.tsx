import { useEffect, useState } from 'react';

interface TypingRolesProps {
  roles: string[];
  className?: string;
}

export function TypingRoles({ roles, className = '' }: TypingRolesProps) {
  const [roleIdx, setRoleIdx] = useState(0);
  const [text, setText] = useState(roles[0] ?? '');
  const [isDeleting, setIsDeleting] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    setRoleIdx(0);
    setText(roles[0] ?? '');
    setIsDeleting(false);
  }, [roles]);

  useEffect(() => {
    if (reducedMotion || roles.length === 0) return;

    const current = roles[roleIdx % roles.length];
    let delay = 75;

    if (!isDeleting && text === current) {
      delay = 1700;
      const t = setTimeout(() => setIsDeleting(true), delay);
      return () => clearTimeout(t);
    }

    if (isDeleting && text === '') {
      delay = 280;
      const t = setTimeout(() => {
        setIsDeleting(false);
        setRoleIdx((prev) => (prev + 1) % roles.length);
      }, delay);
      return () => clearTimeout(t);
    }

    delay = isDeleting ? 40 : 75;
    const t = setTimeout(() => {
      setText(
        isDeleting
          ? current.slice(0, Math.max(0, text.length - 1))
          : current.slice(0, text.length + 1)
      );
    }, delay);

    return () => clearTimeout(t);
  }, [text, isDeleting, roleIdx, roles, reducedMotion]);

  if (reducedMotion) {
    return <span className={className}>{roles[0] ?? ''}</span>;
  }

  return (
    <span className="inline-flex min-h-[1.35em] items-center justify-center lg:justify-start">
      <span className={className}>{text}</span>
      <span
        aria-hidden="true"
        className="ml-0.5 inline-block h-[0.95em] w-[3px] rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.85)] animate-[caret-blink_0.9s_steps(2,start)_infinite]"
      />
    </span>
  );
}
