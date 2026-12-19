interface PageHeaderProps {
  icon: React.ReactNode;
  header: string;
  subHeader: string;
  description: string;
}

export default function PageHeader({
  icon,
  header,
  subHeader,
  description,
}: PageHeaderProps) {
  return (
    <header className="flex flex-col items-center text-center mb-8 sm:mb-12">
      <span className="inline-flex items-center gap-2 rounded-full border border-[#FF007F]/30 bg-[#FF007F]/10 px-3 py-1 text-xs sm:text-sm font-semibold text-[#FF007F]">
        {icon}
        {header}
      </span>
      <h1 className="cormorant-garamond-header text-white font-medium text-3xl sm:text-4xl lg:text-5xl pt-4 pb-3">
        {subHeader}
      </h1>
      <p className="leading-snug inter-subcaption text-[#F9FAFB]/60 text-sm sm:text-base max-w-xl lg:max-w-2xl">
        {description}
      </p>
    </header>
  );
}
