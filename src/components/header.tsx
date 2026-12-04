interface HeaderProps {
  icon: React.ReactNode;
  header: string;
  description: string;
}

export default function Header({ icon, header, description }: HeaderProps){
    return (
          <div className={`flex items-center`}>
            <span
              className={`p-3 border border-white/50 bg-black/ rounded-lg mr-4`}
            >
                {icon}
              
            </span>
            <div>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">
              {header}
            </h1>
            <p className="mt-1 text-sm text-gray-400">
                {description}
            </p>
            </div>
          </div>
    )
}
