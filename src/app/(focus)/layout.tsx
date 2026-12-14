// Focus mode: no menu, only the task. Used for practice, strategy cards, flashcards and onboarding.
export default function FocusLayout({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-dvh flex-col">{children}</div>;
}
