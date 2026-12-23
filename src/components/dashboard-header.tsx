interface HeaderProps {
  header: string;
  description: string;
}

export default function DashboardHeader({ header, description }: HeaderProps) {
  return (
    <div>
      <h1 className="text-2xl font-bold text-white sm:text-3xl xl:text-4xl">
        {header}
      </h1>
      <p className="mt-1 text-sm text-gray-400 sm:text-base">{description}</p>
    </div>
  );
}
