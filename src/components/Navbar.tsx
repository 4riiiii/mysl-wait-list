export default function Navbar() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 md:px-10 lg:px-16">
      {/* MYSL Logo */}
      <span
        className="font-display text-2xl tracking-[0.15em] text-mysl-offwhite md:text-3xl select-none"
        aria-label="Mysl"
      >
        MYSL
      </span>

      {/* Coming Soon Pill Badge */}
      <div className="rounded-full bg-mysl-red px-4 py-1.5 md:px-5 md:py-2">
        <span className="font-sans text-[10px] font-medium uppercase tracking-[0.2em] text-mysl-offwhite md:text-xs">
          Coming Soon
        </span>
      </div>
    </header>
  );
}