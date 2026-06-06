export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 flex flex-col items-center justify-center gap-4 px-6 pb-8 pt-24 md:flex-row md:justify-between md:px-10 lg:px-16">
      {/* Copyright */}
      <p className="font-sans text-xs font-light tracking-wide text-mysl-gray">
        &copy; {year} Mysl. All rights reserved.
      </p>

      {/* Social Links */}
      <div className="flex items-center gap-5">
        <a
          href="https://x.com/mysl"
          target="_blank"
          rel="noopener noreferrer"
          className="font-sans text-xs font-light tracking-wide text-mysl-gray transition-colors duration-300 hover:text-mysl-offwhite"
          aria-label="Mysl on X / Twitter"
        >
          X
        </a>
        <a
          href="https://instagram.com/mysl"
          target="_blank"
          rel="noopener noreferrer"
          className="font-sans text-xs font-light tracking-wide text-mysl-gray transition-colors duration-300 hover:text-mysl-offwhite"
          aria-label="Mysl on Instagram"
        >
          IG
        </a>
      </div>
    </footer>
  );
}