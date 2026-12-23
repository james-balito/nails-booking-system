interface ErrorBannerProps {
  errorMessage: string;
  onLoad: () => void;
  buttonMessage: string;
}

export default function ErrorBanner({
  errorMessage,
  onLoad,
  buttonMessage,
}: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="flex items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
    >
      <span>{errorMessage}</span>
      {errorMessage && (
        <button onClick={onLoad} className="font-semibold text-white underline">
          {buttonMessage}
        </button>
      )}
    </div>
  );
}
